import { esc, highlightLine } from "./java.js";

// LCS line diff -> [{t:"same"|"add"|"del", s, n}] where n is the line number in the new file.
export function lineDiff(oldSrc, newSrc) {
  const a = String(oldSrc || "").split("\n");
  const b = String(newSrc || "").split("\n");
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].trim() === b[j].trim() ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i].trim() === b[j].trim()) { out.push({ t: "same", s: b[j], n: j + 1 }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ t: "del", s: a[i] }); i++; }
    else { out.push({ t: "add", s: b[j], n: j + 1 }); j++; }
  }
  while (i < n) out.push({ t: "del", s: a[i++] });
  while (j < m) { out.push({ t: "add", s: b[j], n: j + 1 }); j++; }
  return out;
}

const UK = { abstract: "«abstract»", interface: "«interface»", enum: "«enum»", exception: "«exception»", generic: "«generic»" };

export function renderUml(classes) {
  const list = classes || [];
  const byName = Object.fromEntries(list.map((c) => [c.name, c]));
  const parents = (c) => [c.extends, ...(c.implements || [])].filter((p) => p && byName[p]);
  const level = {};
  const lv = (c, seen = new Set()) => {
    if (level[c.name] != null) return level[c.name];
    if (seen.has(c.name)) return 0;
    seen.add(c.name);
    const ps = parents(c);
    return (level[c.name] = ps.length ? Math.max(...ps.map((p) => lv(byName[p], seen))) + 1 : 0);
  };
  list.forEach((c) => lv(c));
  const rows = [];
  list.forEach((c) => (rows[level[c.name]] = rows[level[c.name]] || []).push(c));
  const CH = 7.3, LH = 17, PAD = 10, GAP = 26, VGAP = 54;
  const box = {};
  list.forEach((c) => {
    const lines = [c.name, ...(c.fields || []), ...(c.methods || [])];
    const w = Math.max(130, Math.min(300, Math.max(...lines.map((l) => l.length)) * CH + PAD * 2));
    const h = 26 + (UK[c.kind] ? 14 : 0) + Math.max(1, (c.fields || []).length) * LH + Math.max(1, (c.methods || []).length) * LH + 14;
    box[c.name] = { w, h };
  });
  const rowW = rows.map((r) => r.reduce((s, c) => s + box[c.name].w, 0) + GAP * (r.length - 1));
  const W = Math.max(...rowW, 300) + 20;
  let y = 10;
  rows.forEach((r, ri) => {
    let x = (W - rowW[ri]) / 2;
    const rh = Math.max(...r.map((c) => box[c.name].h));
    r.forEach((c) => { Object.assign(box[c.name], { x, y }); x += box[c.name].w + GAP; });
    y += rh + VGAP;
  });
  const H = y - VGAP + 14;
  let s = `<svg class="umlsvg" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W * 1.25}px" role="img" aria-label="class diagram">`;
  s += `<defs><marker id="ut" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0L12 6L0 12z" class="utri"/></marker><marker id="ud" viewBox="0 0 14 10" refX="0" refY="5" markerWidth="14" markerHeight="10" orient="auto"><path d="M0 5L7 0L14 5L7 10z" class="udia"/></marker></defs>`;
  list.forEach((c) => {
    const b = box[c.name];
    parents(c).forEach((p) => {
      const pb = box[p];
      const dashed = (c.implements || []).includes(p);
      s += `<path d="M${b.x + b.w / 2} ${b.y} C ${b.x + b.w / 2} ${b.y - VGAP / 2}, ${pb.x + pb.w / 2} ${pb.y + pb.h + VGAP / 2}, ${pb.x + pb.w / 2} ${pb.y + pb.h + 1}" class="ulink ${dashed ? "dash" : ""}" marker-end="url(#ut)"/>`;
    });
    (c.has || []).forEach(([t, mult]) => {
      const tb = box[t];
      if (!tb) return;
      const sx = b.x + b.w, sy = b.y + 20, tx = tb.x, ty = tb.y + 20;
      const back = tx < sx;
      const x1 = back ? b.x : sx, x2 = back ? tb.x + tb.w : tx;
      s += `<path d="M${x1} ${sy} C ${(x1 + x2) / 2} ${sy}, ${(x1 + x2) / 2} ${ty}, ${x2} ${ty}" class="ulink has" marker-start="url(#ud)"/>`;
      if (mult) s += `<text x="${x2 + (back ? 6 : -6)}" y="${ty - 6}" text-anchor="${back ? "start" : "end"}" class="umult">${esc(mult)}</text>`;
    });
  });
  list.forEach((c, i) => {
    const b = box[c.name];
    let ty = b.y + 18;
    s += `<g class="ubox ${c.isNew ? "new" : ""} k-${c.kind || "class"}" style="--i:${i}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10"/>`;
    if (UK[c.kind]) { s += `<text x="${b.x + b.w / 2}" y="${ty - 2}" text-anchor="middle" class="ust">${UK[c.kind]}</text>`; ty += 14; }
    s += `<text x="${b.x + b.w / 2}" y="${ty}" text-anchor="middle" class="uname">${esc(c.name)}</text>`;
    ty += 8;
    s += `<line x1="${b.x}" y1="${ty}" x2="${b.x + b.w}" y2="${ty}" class="usep"/>`;
    const fs = c.fields && c.fields.length ? c.fields : [""];
    fs.forEach((f) => { ty += LH; s += `<text x="${b.x + PAD}" y="${ty - 4}" class="umem">${esc(f)}</text>`; });
    ty += 4;
    s += `<line x1="${b.x}" y1="${ty}" x2="${b.x + b.w}" y2="${ty}" class="usep"/>`;
    const ms = c.methods && c.methods.length ? c.methods : [""];
    ms.forEach((m) => { ty += LH; s += `<text x="${b.x + PAD}" y="${ty - 4}" class="umem">${esc(m)}</text>`; });
    if (c.isNew) s += `<text x="${b.x + b.w - 8}" y="${b.y - 5}" text-anchor="end" class="unew">NEW</text>`;
    s += `</g>`;
  });
  return s + `</svg>`;
}

export function diffHtml(oldSrc, newSrc, notes) {
  const d = lineDiff(oldSrc, newSrc);
  const nm = Array.isArray(notes) ? Object.fromEntries(notes.map((x) => (Array.isArray(x) ? x : [x.line, x.note]))) : notes || {};
  const keep = d.map((x, k) => x.t !== "same" || d.slice(Math.max(0, k - 2), k + 3).some((y) => y.t !== "same") || nm[x.n]);
  let out = "", skip = 0;
  const flush = () => { if (skip) out += `<div class="fold">... ${skip} unchanged line${skip > 1 ? "s" : ""}</div>`; skip = 0; };
  d.forEach((x, k) => {
    if (!oldSrc || keep[k]) {
      flush();
      out += `<div class="dl ${oldSrc ? x.t : "same"}"><span class="n">${x.n || ""}</span><span class="m">${oldSrc ? (x.t === "add" ? "+" : x.t === "del" ? "-" : "") : ""}</span><span>${highlightLine(x.s) || " "}</span></div>`;
      if (x.n && nm[x.n] && x.t !== "del") out += `<div class="dl note">💡 ${esc(nm[x.n])}</div>`;
    } else skip++;
  });
  flush();
  const add = d.filter((x) => x.t === "add").length, del = d.filter((x) => x.t === "del").length;
  return { html: `<div class="diffv">${out}</div>`, add, del };
}
