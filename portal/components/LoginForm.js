"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const DOORS = {
  student: { title: "Student", icon: "🎒", tag: "Learn · build · level up", sub: "Clear topic tiles, play with the café, earn XP, unlock the jar.", demo: [["aarav", "🦊 Aarav"], ["diya", "🦄 Diya"], ["kabir", "🐯 Kabir"]], pass: "java@123", cta: "Start my quest ▶", ph: "e.g. aarav" },
  tutor: { title: "Tutor", icon: "🧑‍🏫", tag: "Teach · track · present", sub: "Class heatmap, teaching plans, slide launcher and the jar controls.", demo: [], pass: "tutor@123", cta: "Open console ▶", ph: "tutor" },
};

export default function LoginForm() {
  const router = useRouter();
  const [door, setDoor] = useState(null);
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const D = door && DOORS[door];

  async function submit(e, u = username, p = password) {
    e?.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: u, password: p, role: door }) });
    if (res.ok) {
      const { user } = await res.json();
      router.push(user.role === "tutor" ? "/tutor" : "/dashboard");
      router.refresh();
    } else {
      setErr((await res.json()).error);
      setBusy(false);
    }
  }

  if (!door) {
    return (
      <div className="doors">
        {Object.entries(DOORS).map(([k, d], i) => (
          <button key={k} className={`door door-${k}`} onClick={() => setDoor(k)} style={{ animationDelay: `${i * 140}ms` }}>
            <div className="dglow" />
            <div className="dicon">{d.icon}</div>
            <div className="kicker">I am a</div>
            <h2>{d.title}</h2>
            <p className="dtag">{d.tag}</p>
            <p className="muted">{d.sub}</p>
            <span className="dgo">Enter →</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <form className={`panel form form-${door}`} onSubmit={submit}>
      <button type="button" className="back" onClick={() => { setDoor(null); setErr(""); }}>← choose door</button>
      <div className="fhead"><span className="dicon sm">{D.icon}</span><div><div className="kicker">{D.tag}</div><h2>{D.title} sign in</h2></div></div>
      <label>Username<input value={username} onChange={(e) => setU(e.target.value)} placeholder={D.ph} autoFocus /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setP(e.target.value)} placeholder="••••••••" /></label>
      <div className="err">{err}</div>
      <button className="btn pri" disabled={busy} style={{ justifyContent: "center", padding: 15 }}>{busy ? "Opening..." : D.cta}</button>
      {D.demo.length > 0 && (<>
        <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Quick demo login{D.demo.length > 1 ? "s" : ""}</div>
        <div className="demo">
          {D.demo.map(([u, l]) => <button type="button" key={u} onClick={() => { setU(u); setP(D.pass); submit(null, u, D.pass); }}>{l}</button>)}
        </div>
      </>)}
    </form>
  );
}
