"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import course from "@/data/course.js";
import primer from "@/data/primer.js";
import { accent, api } from "@/lib/client.js";

const NAV = [["overview", "📊", "Class heatmap"], ["plan", "⏱️", "120 min run sheet"], ["topic", "📋", "Teaching plan"], ["students", "🧑‍🎓", "Students"], ["jar", "🫙", "Capstone jar"]];

export default function TutorConsole({ rows }) {
  const router = useRouter();
  const [sec, setSec] = useState("overview");
  const [tid, setTid] = useState(1);
  const topics = course.topics;
  const total = topics.length;
  const t = topics.find((x) => x.id === tid);
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.completed.length, 0) / rows.length * 10) / 10 : 0;
  const stuck = topics.map((tp) => ({ tp, n: rows.filter((r) => !r.completed.includes(tp.id) && r.completed.length >= tp.id - 1).length }));
  const totalMin = primer.minutes + topics.reduce((a, x) => a + x.minutes, 0);

  async function reset(target, what) {
    if (!confirm(what === "jar" ? `Put ${target}'s capstone back in the jar?` : `Reset ALL progress for ${target}?`)) return;
    await api({ action: "reset", target, what });
    router.refresh();
  }

  let clock = primer.minutes;
  return (
    <div className="console">
      <aside className="cside">
        <div className="kicker">Tutor console</div>
        {NAV.map(([k, ic, l]) => <button key={k} className={sec === k ? "on" : ""} onClick={() => setSec(k)}><span>{ic}</span>{l}</button>)}
        <div className="cstat"><b>{rows.length}</b><small>students</small></div>
        <div className="cstat"><b>{avg}</b><small>avg topics cleared</small></div>
        <div className="cstat"><b>{rows.filter((r) => r.jar).length}</b><small>capstones picked</small></div>
        <a className="btn pri" href="/presentation/index.html" target="_blank">🎬 Present deck</a>
      </aside>

      <section className="cmain fade" key={sec}>
        {sec === "overview" && (
          <>
            <h1 className="ch">📊 Class heatmap</h1>
            <div className="panel" style={{ overflowX: "auto" }}>
              <table className="heat">
                <thead><tr><th>Student</th><th title="Setup">🧰</th>{topics.map((x) => <th key={x.id} title={x.title} style={{ "--k": accent(x.id) }}>{x.icon}<small>{x.id}</small></th>)}<th>XP</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.username}>
                      <td><span className="hava">{r.avatar}</span>{r.name}</td>
                      <td><i className={`hc ${r.setup ? "ok" : ""}`} /></td>
                      {topics.map((x) => {
                        const ok = r.completed.includes(x.id);
                        const q = r.quiz[x.id];
                        return <td key={x.id}><i className={`hc ${ok ? "ok" : q ? "mid" : ""}`} title={`${r.name} · ${x.title}: ${ok ? "cleared" : q ? "quiz passed" : "not yet"}`} /></td>;
                      })}
                      <td className="mono">{r.xp}</td>
                    </tr>
                  ))}
                  <tr className="foot"><td>Cleared by</td><td className="mono">{rows.filter((r) => r.setup).length}</td>{topics.map((x) => <td key={x.id} className="mono">{rows.filter((r) => r.completed.includes(x.id)).length}</td>)}<td /></tr>
                </tbody>
              </table>
              <div className="legend"><span><i className="hc ok" />cleared</span><span><i className="hc mid" />quiz done</span><span><i className="hc" />not yet</span></div>
            </div>
            <div className="cgrid2">
              <div className="panel">
                <div className="kicker">Where the class is waiting</div>
                <div className="lb wait">{stuck.filter((s) => s.n).slice(0, 6).map((s) => <div key={s.tp.id} style={{ "--k": accent(s.tp.id) }}><b>{s.tp.icon}</b><span>{s.tp.title}</span><div className="mini"><div style={{ width: `${(s.n / Math.max(1, rows.length)) * 100}%`, background: "var(--k)" }} /></div><span className="mono">{s.n}</span></div>)}</div>
                {!stuck.some((s) => s.n) && <p className="muted">Nobody is blocked right now.</p>}
              </div>
              <div className="panel">
                <div className="kicker">XP leaderboard</div>
                <div className="lb">{[...rows].sort((a, b) => b.xp - a.xp).map((r, i) => <div key={r.username} style={{ animationDelay: `${i * 60}ms` }}><b>{i + 1}</b><span>{r.avatar} {r.name}</span><div className="mini"><div style={{ width: `${Math.min(100, (r.xp / (total * 100 + 250)) * 100)}%` }} /></div><span className="mono">{r.xp}</span></div>)}</div>
              </div>
            </div>
          </>
        )}

        {sec === "plan" && (
          <>
            <h1 className="ch">⏱️ 120 minute run sheet</h1>
            <div className="tline"><div style={{ flex: primer.minutes, "--k": "#38bdf8" }} title={`${primer.title} ${primer.minutes} min`}><span>{primer.icon}</span><small>{primer.minutes}'</small></div>{topics.map((x) => <div key={x.id} style={{ flex: x.minutes, "--k": accent(x.id) }} title={`${x.title} ${x.minutes} min`} onClick={() => { setTid(x.id); setSec("topic"); }}><span>{x.icon}</span><small>{x.minutes}'</small></div>)}</div>
            <div className="sheet">
              <div className="panel srow" style={{ "--k": "#38bdf8" }}>
                <div className="tm mono">0:00<small>+{primer.minutes}m</small></div>
                <div className="si">{primer.icon}</div>
                <div><b>Warm-up. {primer.title}</b><div className="muted">{primer.tagline}</div></div>
                <div className="sc" />
                <div className="row"><a className="btn" target="_blank" href="/presentation/index.html#t0">🎬</a><Link className="btn" href="/primer">📖</Link></div>
              </div>
              {topics.map((x) => {
                const start = clock;
                clock += x.minutes;
                return (
                  <div key={x.id} className="panel srow" style={{ "--k": accent(x.id) }}>
                    <div className="tm mono">{String(Math.floor(start / 60)).padStart(1, "0")}:{String(start % 60).padStart(2, "0")}<small>+{x.minutes}m</small></div>
                    <div className="si">{x.icon}</div>
                    <div><b>{x.id}. {x.title}</b><div className="muted">{x.concepts.map((c) => c.title).join(" · ")}</div></div>
                    <div className="sc">{x.cafe && <span className="pill">☕ {x.cafe.title}</span>}</div>
                    <div className="row"><a className="btn" target="_blank" href={`/presentation/index.html#t${x.id}`}>🎬</a><button className="btn" onClick={() => { setTid(x.id); setSec("topic"); }}>📋</button></div>
                  </div>
                );
              })}
              <div className="muted" style={{ textAlign: "right" }}>Total {totalMin} min</div>
            </div>
          </>
        )}

        {sec === "topic" && t && (
          <div style={{ "--acc": accent(t.id) }}>
            <div className="tpick">{topics.map((x) => <button key={x.id} className={x.id === tid ? "on" : ""} onClick={() => setTid(x.id)} style={{ "--k": accent(x.id) }}>{x.icon} {x.id}</button>)}</div>
            <div className="planhead">
              <div><div className="kicker">Topic {t.id} · {t.minutes} minutes</div><h1 className="ch">{t.icon} {t.title}</h1><p className="muted">{t.tagline}</p></div>
              <div className="row"><a className="btn pri" target="_blank" href={`/presentation/index.html#t${t.id}`}>🎬 Launch slides</a><Link className="btn" href={`/topic/${t.id}`}>👀 Student page</Link><Link className="btn" href={`/topic/${t.id}#lab`}>💻 Live code</Link></div>
            </div>
            <div className="cgrid2">
              <div className="panel">
                <div className="kicker">🗣️ Talking points</div>
                <ol className="talk">{t.concepts.map((c, i) => <li key={i}><b>{c.title}</b><span>{c.points[0]}</span></li>)}</ol>
              </div>
              <div className="panel">
                <div className="kicker">☕ Café step {t.cafe?.step}</div>
                <h3 style={{ margin: "6px 0" }}>{t.cafe?.icon} {t.cafe?.title}</h3>
                <p className="muted">{t.cafe?.goal}</p>
                <div className="row" style={{ marginTop: 10 }}>{(t.cafe?.concepts || []).map((c) => <span key={c} className="pill mono">{c}</span>)}</div>
                <Link className="btn" style={{ marginTop: 12 }} href={`/topic/${t.id}#cafe`}>Open the use case →</Link>
              </div>
            </div>
            <div className="cgrid2">
              <div className="panel">
                <div className="kicker">🎤 Ask the class</div>
                {(t.interview || []).map((q, i) => <details key={i} className="askq"><summary><span className={`lv ${q.level}`}>{q.level}</span>{q.q}</summary><p>{q.a}</p>{q.tip && <small>💡 {q.tip}</small>}</details>)}
              </div>
              <div className="panel">
                <div className="kicker">⚠️ Watch for</div>
                {(t.pitfalls || []).map((p, i) => <div key={i} className="watch"><b>{p.title}</b><span>{p.why}</span></div>)}
                <div className="kicker" style={{ marginTop: 16 }}>🌍 Examples ready to show</div>
                <div className="row" style={{ marginTop: 8 }}>{(t.examples || []).map((e, i) => <span key={i} className="pill">{e.icon} {e.title}</span>)}</div>
              </div>
            </div>
          </div>
        )}

        {sec === "students" && (
          <>
            <h1 className="ch">🧑‍🎓 Students</h1>
            <div className="scards">
              {rows.map((r, i) => {
                const jar = r.jar && course.jarProjects.find((j) => j.id === r.jar);
                return (
                  <div key={r.username} className="panel scard" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="sh"><span className="big-ava">{r.avatar}</span><div><b>{r.name}</b><div className="muted mono">@{r.username}</div></div><div className="ring sm" style={{ "--p": (r.completed.length / total) * 100 }}><div>{r.completed.length}</div></div></div>
                    <div className="dots">{topics.map((x) => <i key={x.id} className={r.completed.includes(x.id) ? "ok" : ""} title={x.title} />)}</div>
                    <div className="row" style={{ fontSize: 13 }}><span className="pill">{r.setup ? "✅ setup" : "⏳ setup"}</span><span className="pill mono">{r.xp} XP</span>{jar && <span className="pill">{jar.icon} {jar.title}</span>}</div>
                    <div className="row">{r.jar && <button className="btn" onClick={() => reset(r.username, "jar")}>🫙 Re-jar</button>}<button className="btn" onClick={() => reset(r.username, "all")}>♻️ Reset</button></div>
                  </div>
                );
              })}
            </div>
            <p className="muted" style={{ marginTop: 14 }}>Logins live in data/users.json, progress in data/progress.json.</p>
          </>
        )}

        {sec === "jar" && (
          <>
            <h1 className="ch">🫙 Capstone jar</h1>
            <div className="jgrid">
              {course.jarProjects.map((j) => {
                const who = rows.filter((r) => r.jar === j.id);
                return (
                  <div key={j.id} className="panel jcard" style={{ "--k": j.color }}>
                    <div className="ji">{j.icon}</div>
                    <h3>{j.title}</h3>
                    <p className="muted">{j.brief}</p>
                    <div className="row" style={{ marginTop: 8 }}>{j.mustUse.slice(0, 5).map((m) => <span key={m} className="pill mono">{m}</span>)}</div>
                    <div className="who2">{who.length ? who.map((r) => <span key={r.username}>{r.avatar} {r.name}</span>) : <span className="muted">nobody yet</span>}</div>
                  </div>
                );
              })}
            </div>
            <Link className="btn pri" href="/jar" style={{ marginTop: 16 }}>Preview a shake 🫙</Link>
          </>
        )}
      </section>
    </div>
  );
}
