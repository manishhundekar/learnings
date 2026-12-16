"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import course from "@/data/course.js";
import { api, confetti } from "@/lib/client.js";
import CodeBlock from "@/components/CodeBlock.js";

const SPOTS = [[30, 250, -12], [150, 270, 8], [80, 190, 14], [190, 200, -6], [120, 120, 10]];

function ProjectCard({ j }) {
  const cls = j.starter.match(/public class (\w+)/)[1];
  return (
    <div className="reveal" style={{ display: "grid", gap: 18, "--acc": j.color }}>
      <div className="panel" style={{ borderColor: j.color }}>
        <div className="kicker">Your capstone project</div>
        <h1 className="big">{j.icon} {j.title}</h1>
        <p style={{ fontSize: 18, lineHeight: 1.6 }}>{j.brief}</p>
      </div>
      <div className="demo-grid">
        <div className="panel"><h3 style={{ marginBottom: 8 }}>✅ Must use</h3><ul className="must">{j.mustUse.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div className="panel"><h3 style={{ marginBottom: 8 }}>⭐ Features to build</h3><ul className="feat-list">{j.features.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3 style={{ margin: "14px 0 8px" }}>🚀 Stretch goals</h3><ul className="feat-list">{j.stretch.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
      <CodeBlock title={`Starter: ${cls}.java (compiles and runs, fill the TODOs)`} src={j.starter} download={`${cls}.java`} />
    </div>
  );
}

export default function JarGame({ tutor, locked, remaining, initial }) {
  const router = useRouter();
  const [picked, setPicked] = useState(initial);
  const [phase, setPhase] = useState(initial ? "done" : "idle");
  const [err, setErr] = useState("");
  const project = picked && course.jarProjects.find((j) => j.id === picked);

  async function shake() {
    setErr("");
    setPhase("shaking");
    try {
      const [res] = await Promise.all([api({ action: "jar" }), new Promise((r) => setTimeout(r, 1800))]);
      setPicked(res.id);
      setPhase("flying");
      setTimeout(() => { setPhase("done"); confetti(220); router.refresh(); }, 1100);
    } catch (e) {
      setErr(e.message);
      setPhase("idle");
    }
  }

  return (
    <main className="wrap" style={{ "--acc": "#ffb020" }}>
      <div className="jar-stage">
        <div>
          <div className="kicker">The Capstone Jar</div>
          <h1 className="big">{locked ? "🔒 Locked... for now" : phase === "done" ? "The jar has spoken!" : "Shake the jar, meet your project"}</h1>
          <p className="muted" style={{ fontSize: 18, margin: "10px 0 20px" }}>
            {locked
              ? "Clear every topic tile to unlock the jar. Each student gets one random capstone that uses everything you learned."
              : tutor
                ? "Tutor preview: shake as many times as you like. Nothing is saved. Students get one pick each, spread evenly across the class."
                : phase === "done"
                  ? "This is your project. Team up with 1-2 friends who share it, build it and present it!"
                  : "5 capstones are inside. One shake and it is yours for good. Ready?"}
          </p>
          {locked && (
            <div className="panel">
              <b>Still to clear ({remaining.length}):</b>
              <div className="row" style={{ marginTop: 10 }}>{remaining.map((t) => <Link key={t.id} className="pill" href={`/topic/${t.id}`}>{t.icon} {t.id}. {t.title}</Link>)}</div>
            </div>
          )}
          {!locked && (phase !== "done" || tutor) && (
            <button className="btn pri" style={{ fontSize: 20, padding: "16px 30px" }} onClick={shake} disabled={phase === "shaking" || phase === "flying"}>
              {phase === "shaking" ? "🫨 Shaking..." : phase === "done" ? "🔁 Shake again (preview)" : "🫙 Shake the jar!"}
            </button>
          )}
          <div className="err" style={{ marginTop: 10 }}>{err}</div>
        </div>
        <div className={`jarbox ${phase === "shaking" ? "shaking" : ""} ${phase === "flying" || phase === "done" ? "open" : ""}`}>
          <div className="lid" />
          <div className="glass">
            {course.jarProjects.map((j, i) => {
              const [x, y, r] = SPOTS[i];
              const out = phase === "flying" && j.id === picked;
              const gone = phase === "done" && j.id === picked;
              return (
                <div key={j.id} className={`chit ${out ? "out" : ""}`} style={{ left: x, top: y, background: j.color, "--r": `${r}deg`, transform: `rotate(${r}deg)`, animationDelay: `${i * -0.5}s`, opacity: gone ? 0 : 1 }}>
                  {locked ? "?" : j.icon}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {project && phase === "done" && <div style={{ marginTop: 30 }}><ProjectCard key={project.id} j={project} /></div>}

      {tutor && (
        <div className="panel" style={{ marginTop: 30 }}>
          <h3 style={{ marginBottom: 12 }}>All capstones in the jar</h3>
          <div className="tiles">
            {course.jarProjects.map((j) => (
              <div key={j.id} className="tile" style={{ "--k": j.color }}>
                <div className="ic">{j.icon}</div><h3>{j.title}</h3><p>{j.brief}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
