import { esc } from "./java.js";
import { intBits, hexOf } from "./binary.js";

function vzNode(n, i) {
  return `<div class="node" style="--i:${i}"><span class="e">${n.i || ""}</span><b>${esc(n.t)}</b>${n.s ? `<small>${esc(n.s)}</small>` : ""}</div>`;
}
function vzTree(n, d = 0) {
  const kids = n.c || [];
  return `<li>${vzNode(n, d)}${kids.length ? `<ul>${kids.map((k) => vzTree(k, d + 1)).join("")}</ul>` : ""}</li>`;
}

function memorySvg(v) {
  const stack = v.stack || [];
  const heap = v.heap || [];
  const W = 660, SX = 10, SW = 230, HX = 360, HW = 290, RH = 34, FH = 24, HH = 28;
  const pos = {};
  let y = 40;
  heap.forEach((h) => {
    const hgt = HH + Math.max(1, (h.fields || []).length) * FH + 6;
    pos[h.id] = { y, h: hgt };
    y += hgt + 18;
  });
  const H = Math.max(60 + stack.length * (RH + 8), y) + 10;
  let s = `<svg class="memsvg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="stack and heap diagram">`;
  s += `<defs><marker id="mh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--yl)"/></marker></defs>`;
  s += `<text x="${SX}" y="22" class="mh">STACK</text><text x="${HX}" y="22" class="mh">HEAP</text>`;
  s += `<rect x="${SX - 4}" y="30" width="${SW + 8}" height="${H - 36}" rx="14" class="mzone"/>`;
  const arrows = [];
  stack.forEach((r, i) => {
    const ry = 40 + i * (RH + 8);
    s += `<g class="mrow" style="--i:${i}"><rect x="${SX + 4}" y="${ry}" width="${SW - 8}" height="${RH}" rx="9" class="mbox"/>`;
    s += `<text x="${SX + 14}" y="${ry + 15}" class="mt">${esc(r.type || "")}</text><text x="${SX + 14}" y="${ry + 28}" class="mn">${esc(r.name)}</text>`;
    if (r.ref) {
      s += `<circle cx="${SX + SW - 22}" cy="${ry + RH / 2}" r="5" class="mdot"/>`;
      if (pos[r.ref]) arrows.push([SX + SW - 22, ry + RH / 2, HX, pos[r.ref].y + HH / 2]);
    } else s += `<text x="${SX + SW - 16}" y="${ry + 22}" text-anchor="end" class="mv">${esc(r.val ?? "")}</text>`;
    s += `</g>`;
  });
  heap.forEach((h, i) => {
    const p = pos[h.id];
    s += `<g class="mobj" style="--i:${i}"><rect x="${HX}" y="${p.y}" width="${HW}" height="${p.h}" rx="12" class="mbox heap"/>`;
    s += `<rect x="${HX}" y="${p.y}" width="${HW}" height="${HH}" rx="12" class="mhead"/>`;
    s += `<text x="${HX + 12}" y="${p.y + 19}" class="mtitle">${esc(h.type)}</text><text x="${HX + HW - 10}" y="${p.y + 19}" text-anchor="end" class="mt">${esc(h.id)}</text>`;
    (h.fields || []).forEach(([k, val], j) => {
      const fy = p.y + HH + j * FH + 17;
      s += `<text x="${HX + 12}" y="${fy}" class="mn">${esc(k)}</text>`;
      const sv = String(val);
      if (sv.startsWith("->")) {
        const tid = sv.slice(2);
        s += `<circle cx="${HX + HW - 18}" cy="${fy - 5}" r="4.5" class="mdot"/>`;
        if (pos[tid]) arrows.push([HX + HW - 18, fy - 5, HX + HW, pos[tid].y + HH / 2, true]);
      } else s += `<text x="${HX + HW - 12}" y="${fy}" text-anchor="end" class="mv">${esc(sv)}</text>`;
    });
    s += `</g>`;
  });
  arrows.forEach(([x1, y1, x2, y2, loop], i) => {
    const d = loop ? `M${x1} ${y1} C ${x2 + 60} ${y1}, ${x2 + 60} ${y2}, ${x2 + 2} ${y2}` : `M${x1} ${y1} C ${x1 + 70} ${y1}, ${x2 - 70} ${y2}, ${x2 - 2} ${y2}`;
    s += `<path d="${d}" class="marrow" style="--i:${i}" marker-end="url(#mh)"/>`;
  });
  return s + `</svg>`;
}

function seqSvg(v) {
  const actors = v.actors || [];
  const msgs = v.msgs || [];
  const CW = 170, W = Math.max(360, actors.length * CW), H = 70 + msgs.length * 46 + 20;
  const x = (a) => actors.indexOf(a) * CW + CW / 2;
  let s = `<svg class="seqsvg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="sequence diagram">`;
  s += `<defs><marker id="sh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>`;
  actors.forEach((a, i) => {
    const cx = i * CW + CW / 2;
    s += `<line x1="${cx}" y1="46" x2="${cx}" y2="${H - 8}" class="life"/><rect x="${cx - 70}" y="8" width="140" height="36" rx="12" class="actor"/><text x="${cx}" y="31" text-anchor="middle" class="atext">${esc(a)}</text>`;
  });
  msgs.forEach(([f, t, label], i) => {
    const y = 74 + i * 46;
    const x1 = x(f), x2 = x(t);
    if (f === t) s += `<path d="M${x1} ${y - 8} h40 v18 h-36" class="msg" style="--i:${i}" marker-end="url(#sh)"/><text x="${x1 + 48}" y="${y + 4}" class="mtext">${esc(label)}</text>`;
    else {
      s += `<line x1="${x1}" y1="${y}" x2="${x2 + (x2 > x1 ? -4 : 4)}" y2="${y}" class="msg" style="--i:${i}" marker-end="url(#sh)"/>`;
      s += `<text x="${(x1 + x2) / 2}" y="${y - 8}" text-anchor="middle" class="mtext" style="--i:${i}">${esc(label)}</text>`;
    }
  });
  return s + `</svg>`;
}

export function bitsHtml(value, width, label) {
  const bits = intBits(typeof value === "bigint" ? value : BigInt(Math.trunc(Number(value)) || 0), width);
  const groups = [];
  for (let i = 0; i < bits.length; i += 8) groups.push(bits.slice(i, i + 8));
  return `<div class="bitsv">${label ? `<div class="lbl">${esc(label)}</div>` : ""}<div class="bytes">${groups
    .map((g, gi) => `<div class="byte">${[...g].map((b, bi) => `<span class="bit b${b} ${gi === 0 && bi === 0 ? "sign" : ""}" style="--i:${gi * 8 + bi}">${b}</span>`).join("")}</div>`)
    .join("")}</div><div class="bmeta"><span>decimal <b>${esc(String(value))}</b></span><span>hex <b>0x${hexOf(bits)}</b></span><span>${width} bits = ${width / 8} byte${width > 8 ? "s" : ""}</span><span class="signk">sign bit</span></div></div>`;
}

const VISR = {
  flow: (v) => `<div class="flow">${v.steps.map((s, i) => (i ? `<div class="arrow" style="--i:${i}"></div>` : "") + vzNode(s, i)).join("")}</div>`,
  compare: (v) => `<div class="cmp">${[v.left, v.right].map((x) => `<div class="side"><span class="e">${x.i || ""}</span><h4>${esc(x.t)}</h4><ul>${x.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join('<div class="vs">VS</div>')}</div>`,
  chips: (v) => `<div class="chips" style="grid-template-columns:repeat(${v.cols || 3},minmax(0,1fr))">${v.items.map(([a, b], i) => `<div class="chip" style="--i:${i}"><b>${esc(a)}</b><small>${esc(b)}</small></div>`).join("")}</div>`,
  bars: (v) => `<div class="bars">${v.rows.map(([l, val, note], i) => `<div class="bar"><b>${esc(l)}</b><div class="tr"><div class="fl" style="--i:${i};--w:${Math.max(4, (val / 64) * 100)}%">${val} ${esc(v.unit || "")}</div></div><small>${esc(note)}</small></div>`).join("")}</div>`,
  cells: (v) => `<div class="cells"><div class="lbl">${esc(v.label)}</div><div class="lockers">${v.values.map((x, i) => `<div class="lock ${i === v.hi ? "hi" : ""}" style="--i:${i}"><div>${esc(x)}</div><small>[${i}]</small></div>`).join("")}</div>${v.hi != null && v.values[v.hi] != null ? `<div class="ptr">${esc(String(v.label).split(" ").pop())}[${v.hi}] = ${esc(v.values[v.hi])} | length = ${v.values.length}</div>` : ""}</div>`,
  stack: (v) => `<div class="stackv"><div class="lbl">${esc(v.label)}</div>${[...v.frames].reverse().map((f, i) => `<div class="frame" style="--i:${i}">${esc(f)}</div>`).join("")}</div>`,
  lanes: (v) => `<div class="lanes">${v.lanes.map(([n, ic, s]) => `<div class="lane"><span>${esc(n)}</span><div class="tr" style="--s:${s}s"><div class="fl"></div><span class="rn">${ic}</span></div></div>`).join("")}</div>`,
  cycle: (v) => `<div class="cycle"><div class="ctr">${esc(v.center)}</div>${v.steps.map((s, i) => { const a = (i / v.steps.length) * 2 * Math.PI - Math.PI / 2; return `<div class="st" style="--i:${i};transform:translate(${Math.cos(a) * 125}%,${Math.sin(a) * 290}%)">${esc(s)}</div>`; }).join("")}</div>`,
  tree: (v) => `<div class="tree"><ul>${vzTree(v.root)}</ul></div>`,
  fan: (v) => `<div class="tree"><ul>${vzTree({ ...v.from, c: v.to })}</ul></div>`,
  memory: (v) => memorySvg(v),
  seq: (v) => seqSvg(v),
  bits: (v) => bitsHtml(v.value, v.width || 8, v.label)
};

export function renderVisual(v) {
  if (!v || !VISR[v.type]) return "";
  try {
    return `<div class="vz vz-${v.type}">${VISR[v.type](v)}</div>`;
  } catch (e) {
    return `<div class="vz"><small>diagram unavailable</small></div>`;
  }
}
