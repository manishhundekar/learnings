import course from "@/data/course.js";
import { requireSession, getProgress } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import CodeBlock from "@/components/CodeBlock.js";
import SetupDone from "@/components/SetupDone.js";

export default async function Setup() {
  const user = await requireSession();
  const p = getProgress(user.username);
  const s = course.setup;
  return (
    <>
      <TopBar user={user} />
      <main className="wrap" style={{ "--acc": "#22d3ee" }}>
        <div className="kicker">Tile 1</div>
        <h1 className="big">{s.icon} {s.title}</h1>
        <p className="muted" style={{ fontSize: 18, marginBottom: 28 }}>{s.intro}</p>
        {s.steps.map((st, i) => (
          <div key={i} className="setup-step" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="n">{st.icon}</div>
            <div className="panel">
              <div className="kicker">Step {i + 1}</div>
              <h3 style={{ fontSize: 22, margin: "6px 0 8px" }}>{st.title}</h3>
              <p className="muted" style={{ marginBottom: 12 }}>{st.body}</p>
              <div style={{ display: "grid", gap: 10 }}>
                {st.cmds.map(([label, cmd]) => <CodeBlock key={label} title={label} src={cmd} plain={!cmd.includes("class ")} />)}
              </div>
            </div>
          </div>
        ))}
        <div className="panel" style={{ marginTop: 10 }}>
          <h3 style={{ fontSize: 22, marginBottom: 10 }}>🩺 Troubleshooting</h3>
          {s.troubleshooting.map(([q, a]) => (
            <div key={q} style={{ padding: "12px 0", borderTop: "1px dashed var(--line)" }}>
              <div className="mono" style={{ color: "var(--d)" }}>{q}</div>
              <div className="muted">{a}</div>
            </div>
          ))}
        </div>
        <SetupDone done={p.setupDone} tutor={user.role === "tutor"} />
      </main>
    </>
  );
}
