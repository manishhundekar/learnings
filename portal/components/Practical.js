"use client";
import { useEffect, useState } from "react";
import CodeBlock from "@/components/CodeBlock.js";
import { Xray, CafeSim, Uml, Diff } from "@/components/Widgets.js";

const STAGES = [
  { k: "try", ic: "▶", title: "Try the café", hint: "Play with the café below. Every click shows the Java line that runs behind it." },
  { k: "uml", ic: "🧩", title: "Meet the classes", hint: "Each box is a class. Boxes marked NEW were added today. Lines show who uses whom." },
  { k: "code", ic: "🆚", title: "Read the code", hint: "Green lines are new, red lines were removed. Yellow notes tell you why." },
  { k: "xray", ic: "🔬", title: "Watch it run", hint: "Press ▶ and watch variables appear on the stack and objects on the heap." },
  { k: "you", ic: "🏆", title: "Your turn", hint: "Open the Code lab, try each challenge, run it, then tick it off here." },
];

export default function Practical({ cafe, prevCafe, nextCafe, total: steps, topicId, labOn, openInLab, lessons = [], openLesson }) {
  const key = `prac-t${topicId}`;
  const [stage, setStage] = useState(0);
  const [ticks, setTicks] = useState({});
  const [pv, setPv] = useState("diff");
  useEffect(() => { try { setTicks(JSON.parse(localStorage.getItem(key)) || {}); } catch {} }, [key]);
  const save = (n) => { setTicks(n); localStorage.setItem(key, JSON.stringify(n)); };
  const tick = (id, v) => save({ ...ticks, [id]: v ?? !ticks[id] });

  const chal = cafe.challenges || [];
  const chalDone = chal.filter((_, i) => ticks["c" + i]).length;
  const items = STAGES.map((s) => (s.k === "you" ? chal.length > 0 && chalDone === chal.length : !!ticks[s.k]));
  const S = STAGES[stage];
  const go = (i) => { setStage(i); document.querySelector(".pr-stage")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const doneNext = () => { if (S.k !== "you") tick(S.k, true); if (stage < STAGES.length - 1) go(stage + 1); };
  const showDiff = pv === "diff" && prevCafe;

  return (
    <div className="pr">
      <div className="panel pr-where">
        <div className="kicker">📍 Where are we</div>
        <div className="pr-path">
          <div><small>Last time</small>{prevCafe ? <span>{prevCafe.icon} {prevCafe.title}</span> : <span>🚪 Fresh start</span>}</div>
          <i>➜</i>
          <div className="now"><small>Today · step {cafe.step} of {steps}</small><span>{cafe.icon} {cafe.title}</span></div>
          <i>➜</i>
          <div><small>Next time</small>{nextCafe ? <span>{nextCafe.icon} {nextCafe.title}</span> : <span>🫙 The jar challenge</span>}</div>
        </div>
      </div>

      <div className="panel pr-mission">
        <div>
          <div className="kicker">🎯 What are we building today</div>
          <h2>{cafe.icon} {cafe.title}</h2>
          <p className="pr-goal">{cafe.goal}</p>
          {cafe.story && <p className="muted">{cafe.story}</p>}
        </div>
        <div className="pr-uses"><small>Java you will use</small><div className="row">{(cafe.concepts || []).map((c) => <span key={c} className="pill mono">{c}</span>)}</div>
          {openLesson && (cafe.lessons || []).length > 0 && <><small style={{ marginTop: 12 }}>📚 Revise these concepts first</small><div className="pr-revise">{cafe.lessons.map((id) => { const i = lessons.findIndex((l) => l.id === id); return i < 0 ? null : <button key={id} onClick={() => openLesson(i)}><span>{lessons[i].icon}</span>{lessons[i].title}</button>; })}</div></>}
        </div>
      </div>

      <nav className="pr-steps">
        {STAGES.map((s, i) => (
          <button key={s.k} className={`${i === stage ? "on" : ""} ${items[i] ? "done" : ""}`} onClick={() => go(i)}>
            <span>{items[i] ? "✓" : i + 1}</span>{s.ic} {s.title}
          </button>
        ))}
      </nav>

      <div className="panel pr-stage" key={S.k}>
        <div className="pr-hint">
          <span>{S.ic}</span>
          <div>
            <b>Task {stage + 1}: {S.title}</b>
            {S.k === "try" && cafe.tryIt?.length ? <ol className="pr-try">{cafe.tryIt.map((x, i) => <li key={i}>{x}</li>)}</ol> : <p>{S.hint}</p>}
          </div>
        </div>

        {S.k === "try" && <CafeSim step={cafe.step} />}
        {S.k === "uml" && <Uml classes={cafe.uml} />}
        {S.k === "code" && (
          <div className="codegrid">
            <div className="pcode">
              <div className="seg" style={{ justifySelf: "start" }}>
                {prevCafe && <button className={showDiff ? "on" : ""} onClick={() => setPv("diff")}>🆚 Changes since step {prevCafe.step}</button>}
                <button className={showDiff ? "" : "on"} onClick={() => setPv("code")}>📄 Full code</button>
              </div>
              <div className="pbody">{showDiff ? <Diff before={prevCafe.code} after={cafe.code} notes={cafe.lineNotes} /> : <CodeBlock title="CampusCafe.java" src={cafe.code} download="CampusCafe.java" />}</div>
            </div>
            <div style={{ display: "grid", gap: 14 }}>
              <div className="win"><div className="bar2"><i /><i /><i />what it prints</div><pre className="term">{cafe.output}</pre></div>
              {labOn && <button className="btn" onClick={() => openInLab("cafe")}>💻 Run it yourself in the Code lab</button>}
            </div>
          </div>
        )}
        {S.k === "xray" && <Xray url={`/xray/cafe-step${String(cafe.step).padStart(2, "0")}.json`} title="CampusCafe.java" beats={cafe.beats} />}
        {S.k === "you" && (
          <div className="pr-chal">
            {chal.map((c, i) => (
              <label key={i} className={ticks["c" + i] ? "done" : ""}>
                <input type="checkbox" checked={!!ticks["c" + i]} onChange={() => tick("c" + i)} />
                <span className="pr-cn">{i + 1}</span><span>{c}</span>
              </label>
            ))}
            {labOn && <button className="btn pri" onClick={() => openInLab("cafe")}>💻 Open today's café code in the Code lab</button>}
          </div>
        )}

        <div className="pr-foot">
          <button className="btn" disabled={stage === 0} onClick={() => go(stage - 1)}>◀ Back</button>
          {S.k !== "you" ? <button className="btn pri" onClick={doneNext}>✓ Done, next task ▶</button> : <span className="muted">{chalDone}/{chal.length} challenges ticked</span>}
        </div>
      </div>
    </div>
  );
}
