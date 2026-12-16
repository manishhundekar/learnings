"use client";
import course from "@/data/course.js";

const KW = "abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|synchronized|this|throw|throws|try|var|void|while|true|false|null";
const TOK = new RegExp(`(//.*$)|("(?:\\\\.|[^"\\\\])*")|('(?:\\\\.|[^'\\\\])')|(@\\w+)|\\b(${KW})\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?[LfdD]?)\\b|\\b([A-Z]\\w*)\\b`, "gm");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function highlightJava(src) {
  return src
    .split("\n")
    .map((line) => {
      let out = "";
      let last = 0;
      line.replace(TOK, (m, com, str, chr, ann, kw, num, ty, idx) => {
        out += esc(line.slice(last, idx));
        const cls = com ? "c" : str || chr ? "s" : ann ? "an" : kw ? "k" : num ? "n" : "ty";
        out += `<span class="${cls}">${esc(m)}</span>`;
        last = idx + m.length;
        return m;
      });
      return `<span class="ln">${out + esc(line.slice(last)) || " "}</span>`;
    })
    .join("");
}

export async function api(body) {
  const res = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const PAL = ["#7c5cff", "#22d3ee", "#ff5c8a", "#ffb020", "#22c55e", "#3fa9ff", "#c084fc", "#f97316", "#14b8a6", "#e879f9", "#facc15"];
export const accent = (id) => PAL[(id - 1) % PAL.length];

// A topic without its own build is bound to the next milestone build it feeds into.

export function confetti(n = 140) {
  const cv = document.createElement("canvas");
  cv.className = "confetti";
  cv.width = innerWidth;
  cv.height = innerHeight;
  document.body.appendChild(cv);
  const g = cv.getContext("2d");
  const ps = Array.from({ length: n }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * 0.4, vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 3, c: PAL[i % PAL.length], a: 0, l: 110 }));
  (function loop() {
    g.clearRect(0, 0, cv.width, cv.height);
    let alive = 0;
    ps.forEach((p) => {
      if (p.l-- <= 0) return;
      alive++;
      p.vy += 0.45;
      p.x += p.vx;
      p.y += p.vy;
      p.a += 0.2;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.globalAlpha = Math.min(1, p.l / 40);
      g.fillStyle = p.c;
      g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      g.restore();
    });
    if (alive) requestAnimationFrame(loop);
    else cv.remove();
  })();
}

export function levelFor(xp) {
  const levels = [[0, "Rookie Coder", "🌱"], [300, "Byte Builder", "🧱"], [600, "Object Tamer", "🧩"], [900, "Thread Rider", "🧵"], [1200, "Java Wizard", "🧙"]];
  let cur = levels[0];
  let next = null;
  for (let i = 0; i < levels.length; i++) if (xp >= levels[i][0]) { cur = levels[i]; next = levels[i + 1] || null; }
  return { name: cur[1], icon: cur[2], floor: cur[0], next: next ? next[0] : null, nextName: next ? next[1] : null };
}
