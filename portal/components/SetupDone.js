"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, confetti } from "@/lib/client.js";

export default function SetupDone({ done, tutor }) {
  const router = useRouter();
  const [ok, setOk] = useState(done);
  async function mark() {
    await api({ action: "setup" });
    setOk(true);
    confetti();
    setTimeout(() => router.push("/dashboard"), 1200);
  }
  return (
    <div className="donebar panel">
      <div><b>{ok ? "✅ Your Java lab is ready!" : "Did java -version print 21 or newer?"}</b><div className="muted">{tutor ? "Students earn +50 XP here." : "Mark it done to earn +50 XP."}</div></div>
      <button className="btn pri" onClick={mark} disabled={ok}>{ok ? "Setup complete" : "My setup works ✓"}</button>
    </div>
  );
}
