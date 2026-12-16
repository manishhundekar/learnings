"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";
import { explainOp } from "@/shared/java.js";
import { Xray } from "@/components/Widgets.js";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), { ssr: false, loading: () => <div className="cm-loading">Loading editor...</div> });
const EXT = [java()];

async function post(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: `HTTP ${r.status}` }));
  if (!r.ok && !j.error && !j.stderr) j.error = `HTTP ${r.status}`;
  return j;
}

export default function CodeEditor({ initial, file = "Main", expected, height = "440px", storageKey, beats }) {
  const key = storageKey ? `jq-code-${storageKey}` : null;
  const [code, setCode] = useState(initial || "");
  const [stdin, setStdin] = useState("");
  const [view, setView] = useState("out");
  const [busy, setBusy] = useState("");
  const [run, setRun] = useState(null);
  const [bc, setBc] = useState(null);
  const [trace, setTrace] = useState(null);
  const [showIn, setShowIn] = useState(false);

  useEffect(() => {
    const saved = key && localStorage.getItem(key);
    setCode(saved || initial || "");
    setRun(null); setBc(null); setTrace(null); setView("out");
  }, [initial, key]);

  function change(v) {
    setCode(v);
    if (key) localStorage.setItem(key, v);
  }
  function reset() {
    setCode(initial || "");
    if (key) localStorage.removeItem(key);
  }
  async function doRun() {
    setBusy("run"); setView("out");
    setRun(await post("/api/run", { code, stdin }));
    setBusy("");
  }
  async function doBc() {
    setBusy("bc"); setView("bc");
    setBc(await post("/api/bytecode", { code }));
    setBusy("");
  }
  async function doXray() {
    setBusy("xr"); setView("xr");
    setTrace(await post("/api/xray", { code, stdin }));
    setBusy("");
  }
  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code], { type: "text/x-java" }));
    a.download = `${(run && run.mainClass) || file}.java`;
    a.click();
  }

  const same = run && expected && run.stdout && run.stdout.trim() === expected.trim();
  return (
    <div className="ed">
      <div className="ed-bar">
        <span className="ed-file">☕ {file}.java</span>
        <span className="sp" />
        <button className="ed-b run" onClick={doRun} disabled={!!busy}>{busy === "run" ? "⏳ Running" : "▶ Run"}</button>
        <button className="ed-b" onClick={doBc} disabled={!!busy}>{busy === "bc" ? "⏳" : "🧬"} Bytecode</button>
        <button className="ed-b xr" onClick={doXray} disabled={!!busy}>{busy === "xr" ? "⏳ Tracing" : "🔬 X-ray"}</button>
        <button className="ed-b ghost" onClick={() => setShowIn((s) => !s)} title="Input for Scanner">⌨ stdin</button>
        <button className="ed-b ghost" onClick={reset} title="Back to the original code">↺</button>
        <button className="ed-b ghost" onClick={save} title="Download">⬇</button>
      </div>
      <div className="ed-cm">
        <CodeMirror value={code} height={height} theme={oneDark} extensions={EXT} onChange={change} basicSetup={{ foldGutter: false, highlightActiveLine: true }} />
      </div>
      {showIn && <textarea className="ed-in" value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="Type input lines for Scanner here, one per line" rows={3} />}
      <div className="ed-tabs">
        {[["out", "🖥 Output"], ["bc", "🧬 Bytecode"], ["xr", "🔬 X-ray"]].map(([k, l]) => <button key={k} className={view === k ? "on" : ""} onClick={() => setView(k)}>{l}</button>)}
      </div>
      <div className="ed-panel">
        {view === "out" && (
          !run ? <pre className="term idle">{expected ? `Press ▶ Run. Expected output:\n\n${expected}` : "Press ▶ Run to compile and run your code."}</pre> : (
            <div>
              <div className="ed-stat">
                <span className={`pill ${run.compileOk ? "done" : "bad"}`}>{run.compileOk ? "✓ compiled" : "✗ compile error"}</span>
                {run.compileOk && <span className={`pill ${run.ok ? "done" : "bad"}`}>{run.timedOut ? "⏱ timeout" : `exit ${run.exitCode ?? "-"}`}</span>}
                {run.compileMs != null && <span className="pill mono">javac {run.compileMs} ms</span>}
                {run.ms ? <span className="pill mono">java {run.ms} ms</span> : null}
                {expected && run.compileOk && <span className={`pill ${same ? "done" : ""}`}>{same ? "🎯 matches expected" : "differs from expected"}</span>}
              </div>
              <pre className="term">{run.stdout}{run.stderr ? <span className="bad">{(run.stdout ? "\n" : "") + run.stderr}</span> : null}{!run.stdout && !run.stderr ? <span className="muted">(no output)</span> : null}</pre>
            </div>
          )
        )}
        {view === "bc" && (
          !bc ? <div className="muted pad">Press 🧬 Bytecode to see what javac produced.</div> : !bc.compileOk ? <pre className="term"><span className="bad">{bc.stderr || bc.error}</span></pre> : (
            <div className="bcv">
              {(bc.classes || []).map((c) => (
                <div key={c.name} className="bcc">
                  <div className="bch"><b>{c.name}.class</b><span className="mono">{c.bytes} bytes · Java {c.major - 44} (major {c.major}) · {c.cpCount} constants</span>{c.headHex && <span className="mono hexs">{c.headHex.slice(0, 32).match(/../g).join(" ")}...</span>}</div>
                  {(c.methods || []).map((m) => (
                    <details key={m.name + m.desc} open={m.name === "main"}>
                      <summary><b>{m.name}</b><span className="mono muted">{m.sig || m.desc}</span><span className="pill mono">stack {m.maxStack} · locals {m.maxLocals}</span></summary>
                      <div className="bcl">{(m.code || []).map((ins, i) => (
                        <div key={i} className="bci"><span className="pc">{ins.pc}</span><span className="ln">{ins.line ? `L${ins.line}` : ""}</span><b>{ins.op}</b><span className="arg">{ins.arg}</span><small>{ins.note || explainOp(ins.op)}</small></div>
                      ))}</div>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          )
        )}
        {view === "xr" && (
          !trace ? <div className="muted pad">Press 🔬 X-ray to step through your program line by line: tokens, bytecode, stack, heap.</div> : <Xray trace={trace} title={`${file}.java (live)`} beats={beats} />
        )}
      </div>
    </div>
  );
}
