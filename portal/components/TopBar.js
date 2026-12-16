"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function TopBar({ user }) {
  const router = useRouter();
  const path = usePathname();
  const tutor = user.role === "tutor";
  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  const links = tutor
    ? [["/tutor", "🎛️ Console"], ["/dashboard", "👀 Student view"], ["/assignments", "📝 Assignments"], ["/bits", "🧮 Bits lab"], ["/download", "⬇️ Get app"]]
    : [["/dashboard", "🗺️ Map"], ["/primer", "🌍 Warm-up"], ["/assignments", "📝 Assignments"], ["/bits", "🧮 Bits lab"]];
  return (
    <header className="topbar">
      <Link href={tutor ? "/tutor" : "/dashboard"} className="logo">☕ Java <i>Quest</i>{tutor && <span className="role">Tutor console</span>}</Link>
      <nav className="who">
        {links.map(([h, l]) => <Link key={h} className={`btn ${path === h ? "cur" : ""}`} href={h}>{l}</Link>)}
        {tutor && <a className="btn" href="/presentation/index.html" target="_blank">🎬 Slides</a>}
        <span className="ava">{user.avatar}</span>
        <span className="uname">{user.name}</span>
        <button className="btn" onClick={logout}>Logout</button>
      </nav>
    </header>
  );
}
