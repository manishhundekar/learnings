"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CodeEditor from "@/components/CodeEditor.js";
import { highlightJava as hl } from "@/shared/java.js";

const KEY = "asg-done";

export default function Assignments({ sets, t, p }) {
  const [tid, setTid] = useState(sets.some((s) => s.id === t) ? t : sets[1]?.id ?? 0);
  const S = sets.find((s) => s.id === tid);
  const [k, setK] = useState(S.items.some((i) => i.k === p) ? p : S.items[0]?.k);
  const [done, setDone] = useState({});
  const [ticks, setTicks] = useState({});
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {} }, []);
  useEffect(() => { history.replaceState(null, "", `/assignments?t=${tid}&p=${k}`); setTicks({}); }, [tid, k]);
  const A = S.items.find((i) => i.k === k) || S.items[0];
  const id = `${tid}:${A?.k}`;
  const count = (s) => s.items.filter((i) => done[`${s.id}:${i.k}`]).length;
  const total = sets.reduce((n, s) => n + s.items.length, 0);
  const all = sets.reduce((n, s) => n + count(s), 0);
  function pick(n) { const s = sets.find((x) => x.id === n); setTid(n); setK(s.items[0]?.k); }
  function mark() { const d = { ...done, [id]: !done[id] }; setDone(d); localStorage.setItem(KEY, JSON.stringify(d)); }
  const steps = A ? [
    ["🔮", "Predict", "Read the code. Write down what you think it prints before running it."],
    ["▶️", "Run and compare", A.nd ? "Run it. Threads may print in a different order each run, that is expected." : "Run it and compare with your guess. The ✓ badge tells you if the output matches."],
    A.mistake ? ["💥", "Break it on purpose", "Swap in the wrong version below, run it and read the error or odd output."] : ["🎨", "Make it yours", "Change names, numbers or text to your own idea and run it again."],
    ["🎯", "Explain it", A.goal || "Say in one line what this program teaches."],
  ] : [];

  return (
    <div className="asg">
      <div className="panel asg-bar">
        <label className="asg-sel"><span>Topic</span>
          <select value={tid} onChange={(e) => pick(Number(e.target.value))}>
            {sets.map((s) => <option key={s.id} value={s.id}>{s.id === 0 ? "Warm-up" : `${s.id}.`} {s.icon} {s.title} ({count(s)}/{s.items.length})</option>)}
          </select>
        </label>
        <div className="qscore" style={{ margin: 0, flex: 1 }}><div className="qbar"><div style={{ width: `${(all / total) * 100}%` }} /></div><b>{all} / {total} done</b></div>
        {tid > 0 && <Link className="btn" href={`/topic/${tid}`}>Open topic {tid} ↗</Link>}
      </div>

      <div className="asg-body">
        <aside className="panel asg-list">
          <div className="kicker">{S.items.length} programs · {count(S)} done</div>
          {S.items.map((i, n) => (
            <button key={i.k} className={`${i.k === A?.k ? "on" : ""} ${done[`${tid}:${i.k}`] ? "ok" : ""}`} onClick={() => setK(i.k)}>
              <span>{done[`${tid}:${i.k}`] ? "✓" : n + 1}</span><em>{i.icon}</em><b>{i.title}</b><small>{i.kind}</small>
            </button>
          ))}
        </aside>

        {A && (
          <section className="asg-main" key={id}>
            <div className="panel asg-mission">
              <div>
                <div className="kicker">{A.kind} · {A.file}.java</div>
                <h2>{A.icon} {A.title}</h2>
                {A.brief && <p className="muted">{A.brief}</p>}
              </div>
              <button className={`btn ${done[id] ? "ok" : "pri"}`} onClick={mark}>{done[id] ? "Done ✓" : "Mark done ✓"}</button>
            </div>
            <div className="asg-steps">
              {steps.map(([ic, h, tx], i) => (
                <button key={i} className={`panel asg-step ${ticks[i] ? "ok" : ""}`} onClick={() => setTicks((x) => ({ ...x, [i]: !x[i] }))}>
                  <span>{ticks[i] ? "✅" : ic}</span><b>{i + 1}. {h}</b><p>{tx}</p>
                </button>
              ))}
            </div>
            <CodeEditor key={id} initial={A.src} file={A.file} expected={A.out} storageKey={`asg-${id}`} />
            {A.mistake && (
              <div className="panel pit">
                <div className="kicker">💥 Break it: swap this in</div>
                <div className="bg"><div><small>❌ wrong</small><pre dangerouslySetInnerHTML={{ __html: hl(A.mistake.bad) }} /></div><div><small>✅ right</small><pre dangerouslySetInnerHTML={{ __html: hl(A.mistake.good) }} /></div></div>
                <p>{A.mistake.why}</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
