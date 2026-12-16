"use client";
import { levelFor } from "@/lib/client.js";

export default function XpCard({ xp, done, total }) {
  const lv = levelFor(xp);
  const pct = lv.next ? ((xp - lv.floor) / (lv.next - lv.floor)) * 100 : 100;
  return (
    <div className="panel xp" style={{ display: "flex", gap: 20, alignItems: "center" }}>
      <div className="ring" style={{ "--p": Math.round((done / total) * 100) }}><div>{done}/{total}</div></div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{lv.icon} {lv.name}</div>
        <div className="muted" style={{ fontSize: 14 }}>{xp} XP {lv.next ? `· ${lv.next - xp} to ${lv.nextName}` : "· max level!"}</div>
        <div className="xpbar"><div style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  );
}
