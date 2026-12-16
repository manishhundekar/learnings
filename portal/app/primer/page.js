import Link from "next/link";
import primer from "@/data/primer.js";
import learn from "@/data/learn/index.js";
import { requireSession } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import Lessons from "@/components/Lessons.js";

export default async function PrimerPage() {
  const user = await requireSession();
  return (
    <>
      <TopBar user={user} />
      <main className="wrap wide" style={{ "--acc": "#38bdf8" }}>
        <section className="thead">
          <div className="num">00</div>
          <div>
            <div className="kicker">Warm-up · {primer.minutes} min</div>
            <h1 className="big">{primer.icon} {primer.title}</h1>
            <p className="muted" style={{ fontSize: 17 }}>{primer.tagline}</p>
          </div>
          <div className="row">
            <Link className="btn" href="/dashboard">🗺️ Map</Link>
            <Link className="btn pri" href="/topic/1">Topic 1 ▶</Link>
          </div>
        </section>
        <Lessons lessons={learn[0]} topicId={0} analogy={null} />
      </main>
    </>
  );
}
