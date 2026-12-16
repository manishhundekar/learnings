import Link from "next/link";
import course from "@/data/course.js";
import primer from "@/data/primer.js";
import { requireSession, getProgress, allTopicsDone } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import XpCard from "@/components/XpCard.js";

const PAL = ["#7c5cff", "#22d3ee", "#ff5c8a", "#ffb020", "#22c55e", "#3fa9ff", "#c084fc", "#f97316", "#14b8a6", "#e879f9", "#facc15"];

export default async function Dashboard() {
  const user = await requireSession();
  const p = getProgress(user.username);
  const tutor = user.role === "tutor";
  const done = p.completed.length;
  const total = course.topics.length;
  const nextId = course.topics.find((t) => !p.completed.includes(t.id))?.id;
  const jarOpen = tutor || allTopicsDone(p);
  const jarProject = p.jar && course.jarProjects.find((j) => j.id === p.jar.id);

  return (
    <>
      <TopBar user={user} />
      <main className="wrap">
        <section className="hello">
          <div>
            <div className="kicker">{tutor ? "Tutor control room" : "Your quest map"}</div>
            <h1 className="big">Hey {user.name} {user.avatar}</h1>
            <p className="muted" style={{ fontSize: 18 }}>
              {tutor
                ? "Student view preview: every tile is unlocked. Your console has the class heatmap and teaching plans."
                : done === total
                  ? "All topics conquered! The capstone jar is waiting for you."
                  : `Start with the setup tile, then clear the topics one by one. ${total - done} to go!`}
            </p>
          </div>
          {!tutor && <XpCard xp={p.xp} done={done} total={total} />}
        </section>

        <Link href={`/topic/${nextId || 11}#cafe`} className="cafestrip panel">
          <div className="csl"><span className="kicker">Campus Café</span><b>One project, built across all 11 topics</b></div>
          <div className="csteps">{course.topics.map((t) => <span key={t.id} className={p.completed.includes(t.id) ? "ok" : t.id === nextId ? "cur" : ""} title={t.cafe?.title}><i>{t.cafe?.icon || t.icon}</i><small>{t.id}</small></span>)}</div>
        </Link>

        <div className="tiles">
          <Link href="/setup" className={`tile ${p.setupDone ? "done" : ""} ${!p.setupDone && !tutor ? "isnext" : ""}`} style={{ "--k": "#22d3ee" }}>
            <div className="no">00</div><div className="ic">🧰</div>
            <h3>Local Setup Guide</h3>
            <p>Install the JDK, pick an editor and run your first program.</p>
            <div className="st">{p.setupDone ? <span className="pill done">✓ Ready</span> : <span className="pill">~10 min</span>}<span className="pill">+50 XP</span></div>
          </Link>

          <Link href="/primer" className="tile" style={{ "--k": "#38bdf8" }}>
            <div className="no">✦</div><div className="ic">{primer.icon}</div>
            <h3>{primer.title}</h3>
            <p>{primer.tagline}</p>
            <div className="st"><span className="pill">warm-up</span><span className="pill">~{primer.minutes} min</span></div>
          </Link>

          {course.topics.map((t, i) => {
            const isDone = p.completed.includes(t.id);
            const isNext = !tutor && p.setupDone && t.id === nextId;
            return (
              <Link key={t.id} href={`/topic/${t.id}`} className={`tile ${isDone ? "done" : ""} ${isNext ? "isnext" : ""}`} style={{ "--k": PAL[i % PAL.length], animationDelay: `${(i + 1) * 50}ms` }}>
                <div className="no">{String(t.id).padStart(2, "0")}</div><div className="ic">{t.icon}</div>
                <h3>{t.title}</h3>
                <p>{t.tagline}</p>
                <div className="st">
                  {isDone ? <span className="pill done">✓ Cleared</span> : isNext ? <span className="pill next">▶ Up next</span> : <span className="pill">{t.minutes} min</span>}
                  {t.cafe && <span className="pill build">☕ {t.cafe.title}</span>}
                </div>
              </Link>
            );
          })}

          <Link href="/assignments" className="tile" style={{ "--k": "#f59e0b" }}>
            <div className="no">📝</div><div className="ic">🏋️</div>
            <h3>Assignments</h3>
            <p>Every example and concept program, topic by topic: predict, run, break, fix.</p>
            <div className="st"><span className="pill">after class</span><span className="pill">self-paced</span></div>
          </Link>

          <Link href="/bits" className="tile" style={{ "--k": "#22d3ee" }}>
            <div className="no">0b</div><div className="ic">🧮</div>
            <h3>Bits & Bytes Lab</h3>
            <p>Flip bits, overflow a byte, decode a .class file, see why 0.1 + 0.2 != 0.3.</p>
            <div className="st"><span className="pill">bonus</span><span className="pill">any time</span></div>
          </Link>

          <Link href="/jar" className={`tile jar ${jarOpen ? "" : "locked"}`} style={{ "--k": "#ffb020" }}>
            <div className="bigjar">{jarOpen ? "🫙" : "🔒"}</div>
            <div className="kicker" style={{ color: "var(--d)" }}>Final tile</div>
            <h3 style={{ fontSize: 26 }}>The Capstone Jar</h3>
            <p style={{ maxWidth: "60%" }}>
              {jarProject
                ? `Your capstone: ${jarProject.icon} ${jarProject.title}. Open it to see the brief and starter code.`
                : jarOpen
                  ? "5 real projects are hiding in this jar. Shake it and get yours!"
                  : `Clear all ${total} topic tiles to unlock the jar (${done}/${total} done).`}
            </p>
            <div className="st">{course.jarProjects.map((j) => <span key={j.id} className="pill">{j.icon}</span>)}</div>
          </Link>
        </div>
      </main>
    </>
  );
}
