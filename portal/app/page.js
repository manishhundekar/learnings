import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/server.js";
import LoginForm from "@/components/LoginForm.js";

const FLOAT = ["{ }", "new", "0101", "class", "☕", "int", "→", "CAFEBABE", "@Override", "<T>"];

export default async function Home() {
  const s = await getSession();
  if (s) redirect(s.role === "tutor" ? "/tutor" : "/dashboard");
  return (
    <main className="login">
      <div className="floaters" aria-hidden>{FLOAT.map((f, i) => <span key={i} style={{ "--i": i }}>{f}</span>)}</div>
      <div className="hero">
        <div className="cup">☕</div>
        <h1>Java Quest</h1>
        <p className="muted" style={{ fontSize: 22, marginTop: 10 }}>Think in objects. See the bytes. Build a café.</p>
        <div className="feat">
          <span>🧰 Setup</span><span>📚 11 topics</span><span>☕ 1 café, 11 steps</span><span>🔬 Line X-ray</span><span>💻 Live editor</span><span>🧮 Bits lab</span><span>🫙 Capstone jar</span>
        </div>
        <Link className="getapp" href="/download">⬇️ Get the app on another device</Link>
      </div>
      <LoginForm />
    </main>
  );
}
