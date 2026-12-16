import com.sun.jdi.*;

import java.util.*;

// Builds one memory snapshot (frames, heap, statics) from a suspended VM.
final class Snap {
    static final int MAX_OBJECTS = 40;
    static final int MAX_DEPTH = 4;
    static final int MAX_ITEMS = 24;
    static final int MAX_ENTRIES = 10;
    static final int MAX_STR = 300;
    static final Map<String, Object> NULL = Map.of("null", true);
    static final Map<String, Object> NA = Map.of("na", true);

    private static final Set<String> BOXES = Set.of("java.lang.Integer", "java.lang.Long", "java.lang.Double",
            "java.lang.Character", "java.lang.Boolean", "java.lang.Byte", "java.lang.Short", "java.lang.Float",
            "java.util.concurrent.atomic.AtomicInteger", "java.util.concurrent.atomic.AtomicLong",
            "java.util.concurrent.atomic.AtomicBoolean");

    private final Set<String> userNames;
    private final Map<ReferenceType, List<Field>> instFields = new HashMap<>();
    private final Map<ReferenceType, List<Field>> staticFields = new HashMap<>();
    private final Map<String, Field> namedFields = new HashMap<>();

    private Map<String, Object> heap;
    private ArrayDeque<Object[]> queue;
    private Set<Long> queued;

    Snap(Set<String> userNames) {
        this.userNames = userNames;
    }

    boolean isUser(ReferenceType rt) {
        return rt != null && userNames.contains(rt.name());
    }

    // Returns {frames, heap, statics} for the given thread; user frames only, top first, skipping the first skip user frames.
    Map<String, Object> take(ThreadReference t, List<ReferenceType> userTypes, int skip) {
        heap = new LinkedHashMap<>();
        queue = new ArrayDeque<>();
        queued = new HashSet<>();
        List<Object> frames = new ArrayList<>();
        try {
            for (StackFrame f : t.frames()) {
                Location loc = f.location();
                if (!isUser(loc.declaringType())) continue;
                if (skip > 0) {
                    skip--;
                    continue;
                }
                Map<String, Object> fr = new LinkedHashMap<>();
                fr.put("cls", loc.declaringType().name());
                fr.put("method", loc.method().name());
                fr.put("line", Math.max(0, loc.lineNumber()));
                fr.put("locals", locals(f));
                frames.add(fr);
            }
        } catch (IncompatibleThreadStateException | InvalidStackFrameException e) {
            // thread no longer suspended; keep what we have
        }
        List<Object> statics = statics(userTypes);
        drainQueue();
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("frames", frames);
        r.put("heap", heap);
        r.put("statics", statics);
        return r;
    }

    private List<Object> locals(StackFrame f) {
        List<Object> out = new ArrayList<>();
        try {
            ObjectReference self = f.thisObject();
            if (self != null) out.add(var("this", typeName(self.referenceType().name()), val(self, 0)));
        } catch (RuntimeException ignored) {
        }
        try {
            List<LocalVariable> vars = f.visibleVariables();
            Map<LocalVariable, Value> vals = f.getValues(vars);
            for (LocalVariable lv : vars) {
                String type = lv.genericSignature() != null ? sig(lv.genericSignature()) : typeName(lv.typeName());
                out.add(var(lv.name(), type, val(vals.get(lv), 0)));
            }
        } catch (AbsentInformationException e) {
            try {
                List<Value> args = f.getArgumentValues();
                List<String> types = f.location().method().argumentTypeNames();
                for (int i = 0; i < args.size(); i++) {
                    out.add(var("arg" + i, typeName(types.get(i)), val(args.get(i), 0)));
                }
            } catch (RuntimeException ignored) {
            }
        } catch (RuntimeException ignored) {
        }
        return out;
    }

    private List<Object> statics(List<ReferenceType> types) {
        List<Object> out = new ArrayList<>();
        for (ReferenceType rt : types) {
            try {
                if (!rt.isPrepared()) continue;
                List<Field> fs = staticFields.computeIfAbsent(rt, k -> {
                    List<Field> l = new ArrayList<>();
                    for (Field f : k.fields()) if (f.isStatic() && !f.isSynthetic()) l.add(f);
                    return l;
                });
                if (fs.isEmpty()) continue;
                Map<Field, Value> vals = rt.getValues(fs);
                for (Field f : fs) {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("cls", rt.name());
                    m.put("name", f.name());
                    m.put("type", fieldType(f));
                    m.put("v", val(vals.get(f), 0));
                    out.add(m);
                }
            } catch (RuntimeException ignored) {
            }
        }
        return out;
    }

    static Map<String, Object> var(String name, String type, Object v) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", name);
        m.put("type", type);
        m.put("v", v);
        return m;
    }

    // Encodes a value and queues referenced objects for the heap walk.
    Object val(Value v, int depth) {
        if (v == null) return NULL;
        if (v instanceof PrimitiveValue pv) return Map.of("p", prim(pv));
        if (v instanceof VoidValue) return NA;
        ObjectReference o = (ObjectReference) v;
        long id = o.uniqueID();
        if (depth <= MAX_DEPTH && queued.add(id)) queue.add(new Object[]{o, depth});
        return Map.of("ref", "#" + id);
    }

    private void drainQueue() {
        while (!queue.isEmpty() && heap.size() < MAX_OBJECTS) {
            Object[] q = queue.poll();
            ObjectReference o = (ObjectReference) q[0];
            int d = (Integer) q[1];
            try {
                heap.put("#" + o.uniqueID(), entry(o, d));
            } catch (ObjectCollectedException e) {
                // object was garbage collected; skip it
            } catch (RuntimeException e) {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("type", "?");
                m.put("kind", "other");
                heap.put("#" + o.uniqueID(), m);
            }
        }
    }

    static String prim(PrimitiveValue v) {
        if (v instanceof CharValue c) return charLit(c.value());
        if (v instanceof BooleanValue b) return String.valueOf(b.value());
        if (v instanceof IntegerValue i) return String.valueOf(i.value());
        if (v instanceof LongValue l) return String.valueOf(l.value());
        if (v instanceof DoubleValue d) return String.valueOf(d.value());
        if (v instanceof FloatValue f) return String.valueOf(f.value());
        if (v instanceof ShortValue s) return String.valueOf(s.value());
        if (v instanceof ByteValue b) return String.valueOf(b.value());
        return v.toString();
    }

    static String charLit(char c) {
        return switch (c) {
            case '\n' -> "'\\n'";
            case '\t' -> "'\\t'";
            case '\r' -> "'\\r'";
            case '\0' -> "'\\0'";
            case '\'' -> "'\\''";
            case '\\' -> "'\\\\'";
            default -> "'" + c + "'";
        };
    }

    private Map<String, Object> entry(ObjectReference o, int d) {
        ReferenceType rt = o.referenceType();
        String tn = rt.name();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("type", typeName(tn));
        if (o instanceof StringReference s) {
            m.put("kind", "string");
            m.put("str", clip(s.value()));
        } else if (o instanceof ArrayReference a) {
            m.put("kind", "array");
            int len = a.length();
            m.put("len", len);
            List<Object> items = new ArrayList<>();
            if (len > 0) for (Value v : a.getValues(0, Math.min(len, MAX_ITEMS))) items.add(val(v, d + 1));
            m.put("items", items);
        } else if (o instanceof ThreadReference t) {
            m.put("kind", "thread");
            m.put("name", t.name());
            String st = threadState(t);
            m.put("status", st);
            m.put("alive", !st.equals("NEW") && !st.equals("TERMINATED"));
            if (isUser(rt)) m.put("fields", fields(o, d));
        } else if (isEnum(rt)) {
            m.put("kind", "enum");
            m.put("name", strField(o, "name"));
            Value ord = get(o, "ordinal");
            m.put("ordinal", ord instanceof IntegerValue iv ? iv.value() : 0);
            List<Object> fs = fields(o, d);
            if (!fs.isEmpty()) m.put("fields", fs);
        } else if (BOXES.contains(tn)) {
            m.put("kind", "box");
            Value v = get(o, "value");
            String p = v instanceof PrimitiveValue pv ? prim(pv) : "?";
            if (tn.endsWith("AtomicBoolean")) p = "0".equals(p) ? "false" : "true";
            m.put("p", p);
        } else if (!list(o, tn, d, m) && !map(o, tn, d, m)) {
            if (isUser(rt) || tn.equals("java.lang.Object") || isThrowable(rt)) {
                m.put("kind", "object");
                m.put("fields", fields(o, d));
            } else if (tn.equals("java.lang.StringBuilder") || tn.equals("java.lang.StringBuffer")) {
                m.put("kind", "other");
                m.put("str", clip(builderText(o)));
            } else {
                m.put("kind", "other");
            }
        }
        return m;
    }

    private static String clip(String s) {
        if (s == null) return "";
        return s.length() > MAX_STR ? s.substring(0, MAX_STR) + "..." : s;
    }

    // Instance fields declared in user classes (inherited first); Throwable adds its message.
    private List<Object> fields(ObjectReference o, int d) {
        List<Field> fs = instFields.computeIfAbsent(o.referenceType(), rt -> {
            List<ReferenceType> chain = new ArrayList<>();
            ReferenceType c = rt;
            while (c instanceof ClassType ct) {
                chain.add(0, ct);
                c = ct.superclass();
            }
            List<Field> l = new ArrayList<>();
            for (ReferenceType k : chain) {
                if (k.name().equals("java.lang.Throwable")) {
                    Field f = k.fieldByName("detailMessage");
                    if (f != null) l.add(f);
                    Field c2 = k.fieldByName("cause");
                    if (c2 != null) l.add(c2);
                }
                if (!isUser(k)) continue;
                for (Field f : k.fields()) if (!f.isStatic() && !f.isSynthetic()) l.add(f);
            }
            return l;
        });
        List<Object> out = new ArrayList<>();
        if (fs.isEmpty()) return out;
        Map<Field, Value> vals = o.getValues(fs);
        for (Field f : fs) {
            boolean jdk = f.declaringType().name().equals("java.lang.Throwable");
            Value v = vals.get(f);
            if (jdk && f.name().equals("cause")) {
                if (v == null || v.equals(o)) continue;
                out.add(var("cause", "Throwable", val(v, d + 1)));
            } else if (jdk) {
                out.add(var("message", "String", val(v, d + 1)));
            } else {
                out.add(var(f.name(), fieldType(f), val(v, d + 1)));
            }
        }
        return out;
    }

    private static boolean isEnum(ReferenceType rt) {
        if (!(rt instanceof ClassType ct)) return false;
        for (ClassType c = ct.superclass(); c != null; c = c.superclass()) {
            if (c.name().equals("java.lang.Enum")) return true;
        }
        return false;
    }

    private static boolean isThrowable(ReferenceType rt) {
        if (!(rt instanceof ClassType ct)) return false;
        for (ClassType c = ct; c != null; c = c.superclass()) {
            if (c.name().equals("java.lang.Throwable")) return true;
        }
        return false;
    }

    Value get(ObjectReference o, String name) {
        ReferenceType rt = o.referenceType();
        String key = rt.name() + "#" + rt.hashCode() + "#" + name;
        Field f = namedFields.get(key);
        if (f == null && !namedFields.containsKey(key)) {
            f = rt.fieldByName(name);
            namedFields.put(key, f);
        }
        return f == null ? null : o.getValue(f);
    }

    private int intField(ObjectReference o, String name) {
        Value v = get(o, name);
        return v instanceof PrimitiveValue pv ? pv.intValue() : 0;
    }

    private String strField(ObjectReference o, String name) {
        Value v = get(o, name);
        return v instanceof StringReference s ? s.value() : null;
    }

    private String threadState(ThreadReference t) {
        try {
            if (get(t, "holder") instanceof ObjectReference h) {
                Value v = get(h, "threadStatus");
                if (v instanceof IntegerValue iv) {
                    int s = iv.value();
                    if ((s & 0x4) != 0) return "RUNNABLE";
                    if ((s & 0x400) != 0) return "BLOCKED";
                    if ((s & 0x10) != 0) return "WAITING";
                    if ((s & 0x20) != 0) return "TIMED_WAITING";
                    if ((s & 0x2) != 0) return "TERMINATED";
                    if ((s & 0x1) == 0) return "NEW";
                    return "RUNNABLE";
                }
            }
        } catch (RuntimeException ignored) {
        }
        return switch (t.status()) {
            case ThreadReference.THREAD_STATUS_NOT_STARTED -> "NEW";
            case ThreadReference.THREAD_STATUS_ZOMBIE -> "TERMINATED";
            case ThreadReference.THREAD_STATUS_SLEEPING -> "TIMED_WAITING";
            case ThreadReference.THREAD_STATUS_MONITOR -> "BLOCKED";
            case ThreadReference.THREAD_STATUS_WAIT -> "WAITING";
            default -> "RUNNABLE";
        };
    }

    private String builderText(ObjectReference o) {
        if (!(get(o, "value") instanceof ArrayReference arr)) return "";
        int count = intField(o, "count");
        Value cv = get(o, "coder");
        int coder = cv instanceof PrimitiveValue pv ? pv.intValue() : 0;
        int n = Math.min(count, MAX_STR + 1);
        StringBuilder sb = new StringBuilder();
        if (coder == 0) {
            if (n > 0) for (Value v : arr.getValues(0, Math.min(n, arr.length()))) sb.append((char) (((ByteValue) v).value() & 0xff));
        } else {
            int bytes = Math.min(n * 2, arr.length());
            List<Value> vs = bytes > 0 ? arr.getValues(0, bytes) : List.of();
            for (int i = 0; i + 1 < vs.size(); i += 2) {
                int a = ((ByteValue) vs.get(i)).value() & 0xff, b = ((ByteValue) vs.get(i + 1)).value() & 0xff;
                sb.append((char) (java.nio.ByteOrder.nativeOrder() == java.nio.ByteOrder.LITTLE_ENDIAN ? (b << 8 | a) : (a << 8 | b)));
            }
        }
        return sb.toString();
    }

    private List<Value> arrayItems(Value arr, int from, int count) {
        List<Value> out = new ArrayList<>();
        if (!(arr instanceof ArrayReference a)) return out;
        int len = a.length();
        if (len == 0) return out;
        for (int k = 0; k < count && out.size() < MAX_ITEMS; k++) out.add(a.getValue((from + k) % len));
        return out;
    }

    // Fills list-like collections (lists, deques, sets); returns false if not a known type.
    private boolean list(ObjectReference o, String tn, int d, Map<String, Object> m) {
        int len;
        List<Value> items = new ArrayList<>();
        switch (tn) {
            case "java.util.ArrayList", "java.util.PriorityQueue" -> {
                len = intField(o, "size");
                Value arr = get(o, tn.endsWith("ArrayList") ? "elementData" : "queue");
                if (arr instanceof ArrayReference a && len > 0) items.addAll(a.getValues(0, Math.min(len, MAX_ITEMS)));
            }
            case "java.util.Vector", "java.util.Stack" -> {
                len = intField(o, "elementCount");
                if (get(o, "elementData") instanceof ArrayReference a && len > 0) items.addAll(a.getValues(0, Math.min(len, MAX_ITEMS)));
            }
            case "java.util.Arrays$ArrayList", "java.util.ImmutableCollections$ListN", "java.util.concurrent.CopyOnWriteArrayList" -> {
                Value arr = get(o, tn.endsWith("ListN") ? "elements" : tn.endsWith("CopyOnWriteArrayList") ? "array" : "a");
                len = arr instanceof ArrayReference a ? a.length() : 0;
                items.addAll(arrayItems(arr, 0, len));
            }
            case "java.util.ImmutableCollections$List12", "java.util.ImmutableCollections$Set12" -> {
                Value e0 = get(o, "e0"), e1 = get(o, "e1");
                items.add(e0);
                boolean two = e1 != null && !(e1 instanceof ObjectReference r && r.referenceType().name().equals("java.lang.Object"));
                if (two) items.add(e1);
                len = items.size();
            }
            case "java.util.ImmutableCollections$SetN" -> {
                len = intField(o, "size");
                if (get(o, "elements") instanceof ArrayReference a) {
                    for (Value v : a.getValues()) if (v != null && items.size() < MAX_ITEMS) items.add(v);
                }
            }
            case "java.util.LinkedList" -> {
                len = intField(o, "size");
                Value n = get(o, "first");
                while (n instanceof ObjectReference node && items.size() < MAX_ITEMS) {
                    items.add(get(node, "item"));
                    n = get(node, "next");
                }
            }
            case "java.util.ArrayDeque" -> {
                Value arr = get(o, "elements");
                int head = intField(o, "head"), tail = intField(o, "tail");
                int cap = arr instanceof ArrayReference a ? a.length() : 1;
                len = cap == 0 ? 0 : ((tail - head) % cap + cap) % cap;
                items.addAll(arrayItems(arr, head, len));
            }
            case "java.util.HashSet", "java.util.LinkedHashSet", "java.util.TreeSet" -> {
                Value inner = get(o, tn.endsWith("TreeSet") ? "m" : "map");
                if (!(inner instanceof ObjectReference mo)) return false;
                List<Value[]> es = new ArrayList<>();
                len = entries(mo, mo.referenceType().name(), es, MAX_ITEMS);
                if (len < 0) return false;
                for (Value[] e : es) items.add(e[0]);
            }
            default -> {
                return false;
            }
        }
        m.put("kind", "list");
        m.put("len", len);
        List<Object> enc = new ArrayList<>();
        for (Value v : items) enc.add(val(v, d + 1));
        m.put("items", enc);
        return true;
    }

    private boolean map(ObjectReference o, String tn, int d, Map<String, Object> m) {
        List<Value[]> es = new ArrayList<>();
        int len = entries(o, tn, es, MAX_ENTRIES);
        if (len < 0) return false;
        m.put("kind", "map");
        m.put("len", len);
        List<Object> enc = new ArrayList<>();
        for (Value[] e : es) enc.add(List.of(val(e[0], d + 1), val(e[1], d + 1)));
        m.put("entries", enc);
        return true;
    }

    // Collects up to max [key, value] pairs in iteration order; returns size or -1 if unknown map type.
    private int entries(ObjectReference o, String tn, List<Value[]> out, int max) {
        switch (tn) {
            case "java.util.HashMap", "java.util.Hashtable", "java.util.concurrent.ConcurrentHashMap" -> {
                boolean chm = tn.endsWith("ConcurrentHashMap");
                int len = chm ? (int) longField(o, "baseCount") : intField(o, "size");
                if (tn.endsWith("Hashtable")) len = intField(o, "count");
                if (get(o, "table") instanceof ArrayReference tab) {
                    List<Value> buckets = tab.getValues();
                    int from = tn.endsWith("Hashtable") ? buckets.size() - 1 : 0;
                    for (int k = 0; k < buckets.size() && out.size() < max; k++) {
                        Value n = buckets.get(tn.endsWith("Hashtable") ? from - k : k);
                        while (n instanceof ObjectReference node && out.size() < max) {
                            out.add(new Value[]{get(node, "key"), get(node, chm ? "val" : "value")});
                            n = get(node, "next");
                        }
                    }
                }
                return len;
            }
            case "java.util.LinkedHashMap" -> {
                Value n = get(o, "head");
                while (n instanceof ObjectReference node && out.size() < max) {
                    out.add(new Value[]{get(node, "key"), get(node, "value")});
                    n = get(node, "after");
                }
                return intField(o, "size");
            }
            case "java.util.TreeMap" -> {
                Deque<ObjectReference> st = new ArrayDeque<>();
                Value cur = get(o, "root");
                while ((cur instanceof ObjectReference || !st.isEmpty()) && out.size() < max) {
                    while (cur instanceof ObjectReference c) {
                        st.push(c);
                        cur = get(c, "left");
                    }
                    ObjectReference n = st.pop();
                    out.add(new Value[]{get(n, "key"), get(n, "value")});
                    cur = get(n, "right");
                }
                return intField(o, "size");
            }
            case "java.util.ImmutableCollections$MapN" -> {
                if (get(o, "table") instanceof ArrayReference tab) {
                    List<Value> t = tab.getValues();
                    for (int k = 0; k + 1 < t.size() && out.size() < max; k += 2) {
                        if (t.get(k) != null) out.add(new Value[]{t.get(k), t.get(k + 1)});
                    }
                }
                return intField(o, "size");
            }
            case "java.util.ImmutableCollections$Map1" -> {
                out.add(new Value[]{get(o, "k0"), get(o, "v0")});
                return 1;
            }
            default -> {
                return -1;
            }
        }
    }

    private long longField(ObjectReference o, String name) {
        Value v = get(o, name);
        return v instanceof PrimitiveValue pv ? pv.longValue() : 0;
    }

    static String fieldType(Field f) {
        String g = f.genericSignature();
        return g != null ? sig(g) : typeName(f.typeName());
    }

    // Drops java.lang. and java.util. prefixes; lambdas become "lambda".
    static String typeName(String t) {
        if (t == null) return "?";
        if (t.contains("$$Lambda")) return "lambda";
        if (t.startsWith("java.util.ImmutableCollections$")) {
            String k = t.substring(31);
            return k.startsWith("List") ? "List.of" : k.startsWith("Set") ? "Set.of" : k.startsWith("Map") ? "Map.of" : k;
        }
        if (t.equals("java.util.Arrays$ArrayList")) return "Arrays.asList";
        for (String p : new String[]{"java.lang.", "java.util.", "java.util.function.", "java.util.concurrent.", "java.util.concurrent.atomic.", "java.io."}) {
            if (t.startsWith(p) && t.indexOf('.', p.length()) < 0) return t.substring(p.length());
        }
        return t;
    }

    // Converts a JVM generic signature like Ljava/util/List<Ljava/lang/Integer;>; to List<Integer>.
    static String sig(String s) {
        try {
            int[] pos = {0};
            return sigType(s, pos);
        } catch (RuntimeException e) {
            return s;
        }
    }

    private static String sigType(String s, int[] p) {
        char c = s.charAt(p[0]++);
        switch (c) {
            case 'B': return "byte";
            case 'C': return "char";
            case 'D': return "double";
            case 'F': return "float";
            case 'I': return "int";
            case 'J': return "long";
            case 'S': return "short";
            case 'Z': return "boolean";
            case 'V': return "void";
            case '[': return sigType(s, p) + "[]";
            case '*': return "?";
            case '+': return "? extends " + sigType(s, p);
            case '-': return "? super " + sigType(s, p);
            case 'T': {
                int e = s.indexOf(';', p[0]);
                String n = s.substring(p[0], e);
                p[0] = e + 1;
                return n;
            }
            case 'L': {
                StringBuilder name = new StringBuilder();
                StringBuilder out = new StringBuilder();
                while (true) {
                    char ch = s.charAt(p[0]++);
                    if (ch == ';') {
                        out.append(typeName(name.toString().replace('/', '.')));
                        return out.toString();
                    }
                    if (ch == '<') {
                        out.append(typeName(name.toString().replace('/', '.')));
                        name.setLength(0);
                        List<String> args = new ArrayList<>();
                        while (s.charAt(p[0]) != '>') args.add(sigType(s, p));
                        p[0]++;
                        out.append('<').append(String.join(", ", args)).append('>');
                        char nx = s.charAt(p[0]++);
                        if (nx == ';') return out.toString();
                        out.append('.');
                        continue;
                    }
                    name.append(ch);
                }
            }
            default: throw new IllegalArgumentException(s);
        }
    }
}
