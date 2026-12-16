import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Stream;

// JDI line tracer. Usage: java -cp <toolsOut> XRay <classesDir> <MainClass> <outJson> [maxSteps] [timeoutMs]
public class XRay {
    static final String[] EXCLUDE = {"java.*", "javax.*", "jdk.*", "sun.*", "com.sun.*"};
    static final int OUT_CAP = 256 * 1024;

    final Path classesDir;
    final String mainClass;
    final int maxSteps;
    final long timeoutMs;
    final Set<String> userNames = new HashSet<>();
    final List<ReferenceType> userTypes = new ArrayList<>();
    final List<Object> steps = new ArrayList<>();
    final Map<Long, StepRequest> stepReqs = new HashMap<>();
    final Map<Long, ThreadInfo> threads = new HashMap<>();
    final Stream2 out = new Stream2(), err = new Stream2();
    final Snap snap;

    VirtualMachine vm;
    Process proc;
    boolean truncated, stop, installed;
    String error;
    int outMark;
    List<Object> lastStatics = new ArrayList<>();
    Map<String, Object> lastHeap = new LinkedHashMap<>();

    static final class ThreadInfo {
        String lastEv;
        Location lastLoc;
        int lastFrames;
        int catchFrames = -1;
        String pendingExc;
    }

    // Captures a child stream without blocking; decodes UTF-8 only on complete sequences.
    static final class Stream2 {
        final ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        InputStream in;
        boolean capped;

        void drain() {
            if (in == null) return;
            try {
                byte[] buf = new byte[8192];
                int n;
                while (in.available() > 0 && (n = in.read(buf, 0, Math.min(buf.length, in.available()))) > 0) add(buf, n);
            } catch (IOException ignored) {
            }
        }

        void drainToEof() {
            if (in == null) return;
            try {
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) add(buf, n);
            } catch (IOException ignored) {
            }
        }

        void add(byte[] b, int n) {
            int room = OUT_CAP - bytes.size();
            if (room <= 0) {
                capped = true;
                return;
            }
            bytes.write(b, 0, Math.min(n, room));
        }

        String text() {
            byte[] b = bytes.toByteArray();
            int end = b.length;
            int k = end - 1, back = 0;
            while (k >= 0 && back < 4 && (b[k] & 0xC0) == 0x80) {
                k--;
                back++;
            }
            if (k >= 0 && (b[k] & 0x80) != 0) {
                int need = (b[k] & 0xE0) == 0xC0 ? 2 : (b[k] & 0xF0) == 0xE0 ? 3 : (b[k] & 0xF8) == 0xF0 ? 4 : 1;
                if (end - k < need) end = k;
            }
            return new String(b, 0, end, StandardCharsets.UTF_8);
        }
    }

    XRay(Path classesDir, String mainClass, int maxSteps, long timeoutMs) throws IOException {
        this.classesDir = classesDir.toAbsolutePath();
        this.mainClass = mainClass;
        this.maxSteps = maxSteps;
        this.timeoutMs = timeoutMs;
        try (Stream<Path> s = Files.walk(this.classesDir)) {
            s.filter(p -> p.toString().endsWith(".class")).forEach(p -> {
                String rel = this.classesDir.relativize(p).toString().replace('\\', '/');
                userNames.add(rel.substring(0, rel.length() - 6).replace('/', '.'));
            });
        }
        snap = new Snap(userNames);
    }

    public static void main(String[] a) throws Exception {
        if (a.length < 3) {
            System.err.println("usage: XRay <classesDir> <MainClass> <outJson> [maxSteps] [timeoutMs]");
            System.exit(2);
        }
        XRay x = new XRay(Paths.get(a[0]), a[1], a.length > 3 ? Integer.parseInt(a[3]) : 400, a.length > 4 ? Long.parseLong(a[4]) : 20000);
        Map<String, Object> res = x.run();
        Files.writeString(Paths.get(a[2]), Json.write(res), StandardCharsets.UTF_8);
        System.exit(0);
    }

    Map<String, Object> run() {
        Map<String, Object> res = new LinkedHashMap<>();
        String jdk = System.getProperty("java.version");
        int exitCode = -1;
        try {
            launch();
            jdk = vm.version();
            loop();
        } catch (VMDisconnectedException ignored) {
        } catch (Exception e) {
            error = "tracer: " + e;
        } finally {
            exitCode = finish();
        }
        String ev = truncated
                ? (error != null ? "stopped: " + error : "stopped after " + maxSteps + " steps")
                : "program ended (exit code " + exitCode + ")";
        addEnd(ev);
        res.put("key", "");
        res.put("file", "");
        res.put("mainClass", mainClass);
        res.put("source", "");
        res.put("ok", error == null || truncated);
        res.put("error", error);
        res.put("stdout", out.text());
        res.put("stderr", err.text());
        res.put("truncated", truncated);
        res.put("jdk", jdk);
        res.put("classes", new ArrayList<>());
        res.put("steps", steps);
        return res;
    }

    void launch() throws Exception {
        LaunchingConnector lc = Bootstrap.virtualMachineManager().defaultConnector();
        Map<String, Connector.Argument> args = lc.defaultArguments();
        args.get("main").setValue(mainClass);
        args.get("options").setValue("-cp \"" + classesDir + "\" -Xss16m -XX:+UseSerialGC -Xmx128m -Xshare:auto"
                + " -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 -Dfile.encoding=UTF-8");
        args.get("suspend").setValue("true");
        vm = lc.launch(args);
        proc = vm.process();
        out.in = proc.getInputStream();
        err.in = proc.getErrorStream();
        try {
            proc.getOutputStream().close();
        } catch (IOException ignored) {
        }
        EventRequestManager erm = vm.eventRequestManager();
        ClassPrepareRequest cpr = erm.createClassPrepareRequest();
        for (String e : EXCLUDE) cpr.addClassExclusionFilter(e);
        cpr.setSuspendPolicy(EventRequest.SUSPEND_ALL);
        cpr.enable();
        ThreadDeathRequest tdr = erm.createThreadDeathRequest();
        tdr.setSuspendPolicy(EventRequest.SUSPEND_NONE);
        tdr.enable();
    }

    void installRequests() {
        installed = true;
        EventRequestManager erm = vm.eventRequestManager();
        MethodEntryRequest me = erm.createMethodEntryRequest();
        MethodExitRequest mx = erm.createMethodExitRequest();
        for (String e : EXCLUDE) {
            me.addClassExclusionFilter(e);
            mx.addClassExclusionFilter(e);
        }
        me.setSuspendPolicy(EventRequest.SUSPEND_ALL);
        mx.setSuspendPolicy(EventRequest.SUSPEND_ALL);
        me.enable();
        mx.enable();
        ExceptionRequest er = erm.createExceptionRequest(null, true, true);
        er.setSuspendPolicy(EventRequest.SUSPEND_ALL);
        er.enable();
    }

    void loop() throws InterruptedException {
        long start = System.currentTimeMillis();
        EventQueue q = vm.eventQueue();
        while (true) {
            if (System.currentTimeMillis() - start > timeoutMs) {
                truncated = true;
                error = "timed out after " + timeoutMs + " ms";
                return;
            }
            out.drain();
            err.drain();
            EventSet es = q.remove(100);
            if (es == null) continue;
            boolean dead = false;
            for (Event e : es) {
                if (e instanceof VMDisconnectEvent) dead = true;
                else if (!stop) handle(e);
            }
            if (dead || stop) return;
            es.resume();
        }
    }

    boolean isUser(ReferenceType rt) {
        return snap.isUser(rt);
    }

    ThreadInfo info(ThreadReference t) {
        return threads.computeIfAbsent(t.uniqueID(), k -> new ThreadInfo());
    }

    void handle(Event e) {
        try {
            if (e instanceof ClassPrepareEvent cp) {
                if (isUser(cp.referenceType())) {
                    userTypes.add(cp.referenceType());
                    if (!installed) installRequests();
                }
            } else if (e instanceof MethodEntryEvent me) {
                Method m = me.method();
                if (!isUser(m.declaringType()) || skipMethod(m)) return;
                ThreadReference t = me.thread();
                ensureStep(t);
                int skip = userFramesAbove(t, m);
                if (skip >= 0) record(t, "enter", enterText(t, m, skip), skip);
            } else if (e instanceof MethodExitEvent mx) {
                Method m = mx.method();
                if (!isUser(m.declaringType()) || skipMethod(m)) return;
                ThreadReference t = mx.thread();
                ThreadInfo ti = info(t);
                String text;
                if (ti.pendingExc != null && t.frameCount() > ti.catchFrames) {
                    text = "exits by exception " + ti.pendingExc;
                } else if (m.name().equals("<init>")) {
                    text = "object ready";
                } else if (m.name().equals("<clinit>")) {
                    text = "class ready";
                } else if (m.returnTypeName().equals("void")) {
                    text = "returns void";
                } else {
                    text = "returns " + shortVal(mx.returnValue());
                }
                record(t, "exit", text);
            } else if (e instanceof StepEvent se) {
                Location loc = se.location();
                if (!isUser(loc.declaringType()) || loc.lineNumber() <= 0) return;
                ThreadReference t = se.thread();
                ThreadInfo ti = info(t);
                int fc = t.frameCount();
                if (ti.pendingExc != null && fc <= ti.catchFrames) {
                    ti.pendingExc = null;
                    ti.catchFrames = -1;
                }
                if ("enter".equals(ti.lastEv) && loc.equals(ti.lastLoc) && fc == ti.lastFrames) return;
                record(t, "step", "");
            } else if (e instanceof ExceptionEvent xe) {
                onException(xe);
            } else if (e instanceof ThreadDeathEvent td) {
                StepRequest sr = stepReqs.remove(td.thread().uniqueID());
                if (sr != null) {
                    try {
                        vm.eventRequestManager().deleteEventRequest(sr);
                    } catch (RuntimeException ignored) {
                    }
                }
            }
        } catch (IncompatibleThreadStateException | ObjectCollectedException | InvalidStackFrameException ignored) {
        }
    }

    // JDWP may report a method entry late (co-located event deferral); count user frames above the entered method.
    int userFramesAbove(ThreadReference t, Method m) throws IncompatibleThreadStateException {
        int n = 0;
        for (StackFrame f : t.frames()) {
            Location loc = f.location();
            if (loc.method().equals(m)) return n;
            if (isUser(loc.declaringType())) n++;
        }
        return -1;
    }

    static boolean skipMethod(Method m) {
        return m.isSynthetic() && !m.name().startsWith("lambda$");
    }

    void ensureStep(ThreadReference t) {
        if (stepReqs.containsKey(t.uniqueID())) return;
        StepRequest sr = vm.eventRequestManager().createStepRequest(t, StepRequest.STEP_LINE, StepRequest.STEP_INTO);
        for (String e : EXCLUDE) sr.addClassExclusionFilter(e);
        sr.setSuspendPolicy(EventRequest.SUSPEND_ALL);
        sr.enable();
        stepReqs.put(t.uniqueID(), sr);
    }

    void onException(ExceptionEvent xe) throws IncompatibleThreadStateException {
        Location th = xe.location(), cl = xe.catchLocation();
        boolean thUser = isUser(th.declaringType());
        boolean clUser = cl != null && isUser(cl.declaringType());
        if (!thUser && !clUser) return;
        ThreadReference t = xe.thread();
        ObjectReference ex = xe.exception();
        String name = Snap.typeName(ex.referenceType().name());
        String msg = null;
        Value mv = snap.get(ex, "detailMessage");
        if (mv instanceof StringReference s) msg = s.value();
        ThreadInfo ti = info(t);
        ti.pendingExc = name;
        ti.catchFrames = 0;
        if (cl != null) {
            List<StackFrame> fs = t.frames();
            for (int i = 0; i < fs.size(); i++) {
                if (fs.get(i).location().method().equals(cl.method())) {
                    ti.catchFrames = fs.size() - i;
                    break;
                }
            }
        }
        String text = "throws " + name + (msg != null ? ": " + msg : "");
        if (clUser) text += "; caught at line " + cl.lineNumber();
        else if (cl == null) text += " (uncaught)";
        record(t, "exception", text);
    }

    String enterText(ThreadReference t, Method m, int skip) throws IncompatibleThreadStateException {
        String cls = Snap.typeName(m.declaringType().name());
        if (m.name().equals("<clinit>")) return "loads class " + cls;
        List<String> parts = new ArrayList<>();
        try {
            for (StackFrame f : t.frames()) {
                if (!f.location().method().equals(m)) continue;
                for (Value v : f.getArgumentValues()) parts.add(shortVal(v));
                break;
            }
        } catch (RuntimeException ignored) {
        }
        if (m.name().equals("main") && m.isStatic()) return "calls main(args)";
        String args = "(" + String.join(", ", parts) + ")";
        if (m.name().equals("<init>")) return "new " + cls + args;
        if (m.name().startsWith("lambda$")) return "runs lambda" + args;
        return "calls " + m.name() + args;
    }

    static String shortVal(Value v) {
        if (v == null) return "null";
        if (v instanceof PrimitiveValue pv) return Snap.prim(pv);
        if (v instanceof VoidValue) return "void";
        if (v instanceof StringReference s) {
            String x = s.value();
            return "\"" + (x.length() > 24 ? x.substring(0, 24) + "..." : x) + "\"";
        }
        if (v instanceof ArrayReference a) {
            String tn = Snap.typeName(a.referenceType().name());
            return tn.substring(0, tn.length() - 1) + a.length() + "]";
        }
        ObjectReference o = (ObjectReference) v;
        String tn = Snap.typeName(o.referenceType().name());
        if (Set.of("Integer", "Long", "Double", "Float", "Short", "Byte", "Character", "Boolean").contains(tn)) {
            try {
                Value inner = o.getValue(o.referenceType().fieldByName("value"));
                if (inner instanceof PrimitiveValue pv) return Snap.prim(pv);
            } catch (RuntimeException ignored) {
            }
        }
        return tn + " #" + o.uniqueID();
    }

    String takeOut() {
        out.drain();
        String all = out.text();
        String d = all.substring(Math.min(outMark, all.length()));
        outMark = all.length();
        return d;
    }

    void record(ThreadReference t, String ev, String text) throws IncompatibleThreadStateException {
        record(t, ev, text, 0);
    }

    void record(ThreadReference t, String ev, String text, int skip) throws IncompatibleThreadStateException {
        if (steps.size() >= maxSteps) {
            truncated = true;
            stop = true;
            return;
        }
        Map<String, Object> s = snap.take(t, userTypes, skip);
        @SuppressWarnings("unchecked")
        List<Object> frames = (List<Object>) s.get("frames");
        if (frames.isEmpty()) return;
        @SuppressWarnings("unchecked")
        Map<String, Object> top = (Map<String, Object>) frames.get(0);
        Map<String, Object> st = new LinkedHashMap<>();
        st.put("i", steps.size());
        st.put("thread", t.name());
        st.put("line", top.get("line"));
        st.put("cls", top.get("cls"));
        st.put("method", top.get("method"));
        st.put("depth", frames.size());
        st.put("frames", frames);
        st.put("heap", s.get("heap"));
        st.put("statics", s.get("statics"));
        st.put("out", takeOut());
        st.put("ev", ev);
        st.put("evText", text);
        steps.add(st);
        @SuppressWarnings("unchecked")
        List<Object> stat = (List<Object>) s.get("statics");
        @SuppressWarnings("unchecked")
        Map<String, Object> hp = (Map<String, Object>) s.get("heap");
        lastStatics = stat;
        lastHeap = hp;
        ThreadInfo ti = info(t);
        ti.lastEv = ev;
        ti.lastFrames = t.frameCount();
        ti.lastLoc = t.frame(0).location();
        if (skip > 0) ti.lastEv = "late";
    }

    int finish() {
        int code = -1;
        if (proc == null) return code;
        if (truncated || stop) {
            out.drain();
            err.drain();
            try {
                vm.exit(1);
            } catch (RuntimeException ignored) {
            }
            proc.destroyForcibly();
        }
        long until = System.currentTimeMillis() + 3000;
        while (proc.isAlive() && System.currentTimeMillis() < until) {
            out.drain();
            err.drain();
            try {
                Thread.sleep(10);
            } catch (InterruptedException e) {
                break;
            }
        }
        if (proc.isAlive()) proc.destroyForcibly();
        try {
            if (proc.waitFor(2, java.util.concurrent.TimeUnit.SECONDS)) code = proc.exitValue();
        } catch (InterruptedException ignored) {
        }
        if (!truncated) {
            out.drainToEof();
            err.drainToEof();
        }
        return code;
    }

    // Final step: no frames; keeps statics and only heap objects still reachable from them.
    void addEnd(String text) {
        Map<String, Object> heap = new LinkedHashMap<>();
        ArrayDeque<Object> work = new ArrayDeque<>(lastStatics);
        while (!work.isEmpty()) {
            Object o = work.poll();
            if (o instanceof Map<?, ?> m) {
                Object r = m.get("ref");
                if (r instanceof String id && m.size() == 1) {
                    Object h = lastHeap.get(id);
                    if (h != null && !heap.containsKey(id)) {
                        heap.put(id, h);
                        work.add(h);
                    }
                } else {
                    work.addAll(m.values());
                }
            } else if (o instanceof List<?> l) {
                work.addAll(l);
            }
        }
        Map<String, Object> st = new LinkedHashMap<>();
        st.put("i", steps.size());
        st.put("thread", "main");
        st.put("line", 0);
        st.put("cls", mainClass);
        st.put("method", "");
        st.put("depth", 0);
        st.put("frames", new ArrayList<>());
        st.put("heap", heap);
        st.put("statics", lastStatics);
        String all = out.text();
        st.put("out", all.substring(Math.min(outMark, all.length())));
        st.put("ev", "end");
        st.put("evText", text);
        steps.add(st);
    }
}
