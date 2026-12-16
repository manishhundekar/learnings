import course from "@/data/course.js";
import primer from "@/data/primer.js";
import learn from "@/data/learn/index.js";
import { requireSession } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import Assignments from "@/components/Assignments.js";

function sets() {
  return [{ ...primer, examples: [] }, ...course.topics].map((t) => {
    const items = [];
    (t.examples || []).forEach((e, i) => items.push({ k: "ex" + i, kind: "Example", icon: e.icon, title: e.title, brief: e.scenario, goal: e.takeaway, file: e.code.file, src: e.code.src, out: e.code.nondeterministic ? "" : e.code.output, nd: !!e.code.nondeterministic }));
    (learn[t.id] || []).forEach((l) => l.code?.src && items.push({ k: "l" + l.id, kind: "Concept", icon: l.icon, title: l.title, brief: l.hook, goal: l.remember, file: l.code.file, src: l.code.src, out: l.code.output, mistake: l.mistake?.bad ? l.mistake : null }));
    return { id: t.id, icon: t.icon, title: t.title, items };
  });
}

export default async function AssignmentsPage({ searchParams }) {
  const user = await requireSession();
  const q = await searchParams;
  return (
    <>
      <TopBar user={user} />
      <main className="wrap wide" style={{ "--acc": "#f59e0b" }}>
        <section className="thead">
          <div className="num">📝</div>
          <div>
            <div className="kicker">Practise after the workshop · at your own pace</div>
            <h1 className="big">Assignments</h1>
            <p className="muted" style={{ fontSize: 17 }}>Pick a topic, pick a program, then predict, run, break and fix it.</p>
          </div>
        </section>
        <Assignments sets={sets()} t={Number(q?.t ?? 1)} p={q?.p || ""} />
      </main>
    </>
  );
}
