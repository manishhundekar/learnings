import { requireSession } from "@/lib/server.js";
import TopBar from "@/components/TopBar.js";
import { BitsLab } from "@/components/Widgets.js";
import { Visual } from "@/components/Widgets.js";

const PIPE = { type: "flow", steps: [{ i: "⌨️", t: "you type 'A'", s: "key press" }, { i: "🔢", t: "char 65", s: "UTF-16 code" }, { i: "💡", t: "0100 0001", s: "8 switches" }, { i: "🧠", t: "RAM cell", s: "1 byte" }, { i: "⚡", t: "CPU", s: "adds, compares" }] };

export default async function BitsPage() {
  const user = await requireSession();
  return (
    <>
      <TopBar user={user} />
      <main className="wrap wide">
        <section className="thead">
          <div className="num" style={{ "--acc": "#22d3ee" }}>0b</div>
          <div>
            <div className="kicker">Under every line of Java</div>
            <h1 className="big">🧮 Bits & Bytes Lab</h1>
            <p className="muted" style={{ fontSize: 17 }}>Everything is switches: on = 1, off = 0. Play with them.</p>
          </div>
        </section>
        <div className="panel" style={{ marginBottom: 18 }}><Visual v={PIPE} /></div>
        <div className="panel"><BitsLab /></div>
      </main>
    </>
  );
}
