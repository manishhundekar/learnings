import { esc, highlightLine, lexLine, explainOp, LEX_INFO, PRIM_BITS } from "./java.js";
import { floatParts, hexOf, intBits, utf8Bytes } from "./binary.js";
import { bitsHtml } from "./vis.js";

const SHORT = (t) => String(t || "").replace(/\bjava\.(lang|util)\./g, "");

function fmtVal(v) {
  if (!v) return "?";
  if (v.null) return "null";
  if (v.na) return "?";
  if (v.ref) return v.ref;
  return v.p;
}

export function binaryCard(type, raw) {
  const t = SHORT(type);
  const s = String(raw);
  if (t === "double" || t === "float") {
    const w = t === "float" ? 32 : 64;
    const f = floatParts(Number(s), w);
    return `<div class="bincard"><div class="bt">${t} ${esc(s)} in IEEE-754 (${w} bits)</div><div class="fbits"><span class="fs">${f.sign}</span><span class="fe">${f.exp}</span><span class="fm">${f.mant}</span></div><div class="bmeta"><span class="fs">sign ${f.sign === "1" ? "-" : "+"}</span><span class="fe">exponent ${f.expVal}</span><span class="fm">fraction bits</span></div><small>value = (-1)^sign x 1.fraction x 2^${f.expVal}. Most decimals (like 0.1) cannot be stored exactly.</small></div>`;
  }
  if (t === "boolean") return `<div class="bincard"><div class="bt">boolean ${esc(s)}</div>${bitsHtml(s === "true" ? 1 : 0, 8)}<small>The JVM works with booleans as int 0 or 1; arrays store them as 1 byte each.</small></div>`;
  if (t === "char") {
    const ch = s.replace(/^'|'$/g, "");
    const code = ch.codePointAt(0) || 0;
    const u8 = utf8Bytes(ch);
    return `<div class="bincard"><div class="bt">char '${esc(ch)}' = UTF-16 code ${code} (U+${code.toString(16).toUpperCase().padStart(4, "0")})</div>${bitsHtml(code, 16)}<small>In a UTF-8 file it takes ${u8.length} byte${u8.length > 1 ? "s" : ""}: ${u8.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ")}</small></div>`;
  }
  if (PRIM_BITS[t]) {
    const w = PRIM_BITS[t];
    const n = BigInt(s.replace(/[Ll]$/, ""));
    const bits = intBits(n, w);
    const neg = n < 0n;
    return `<div class="bincard"><div class="bt">${t} ${esc(s)} (${w} bits, two's complement)</div>${bitsHtml(n, w)}${neg ? `<small>Negative: write ${-n} in binary, flip every bit, add 1.</small>` : `<small>Each box is a power of two. Highest bit is the sign.</small>`}</div>`;
  }
  return "";
}

function stringCard(str) {
  const chars = [...String(str)].slice(0, 16);
  return `<div class="bincard"><div class="bt">String "${esc(str)}" = ${String(str).length} UTF-16 chars inside a byte[] (Latin-1 compact strings use 1 byte each)</div><div class="strchars">${chars.map((c) => `<span><b>${esc(c)}</b><small>${c.codePointAt(0)}</small><i>${(c.codePointAt(0) || 0).toString(2).padStart(8, "0")}</i></span>`).join("")}</div></div>`;
}

function heapLabel(o) {
  if (!o) return "?";
  if (o.kind === "string") return `"${o.str}"`;
  if (o.kind === "box") return `${SHORT(o.type)}(${o.p})`;
  if (o.kind === "enum") return `${SHORT(o.type)}.${o.name}`;
  return SHORT(o.type);
}

function narrate(prev, cur, src) {
  const out = [];
  if (!prev) return [["🚀", "JVM started: class loaded, main() frame pushed on the stack"]];
  const pf = prev.frames || [], cf = cur.frames || [];
  if (cur.ev === "enter") out.push(["📥", `Called ${cur.method}() - a fresh stack frame is pushed`]);
  else if (cur.ev === "exit") out.push(["📤", `${cur.method}() ${cur.evText || "finished"} - its frame pops off`]);
  else if (cur.ev === "exception") out.push(["💥", cur.evText || "exception thrown"]);
  else if (cur.ev === "end") out.push(["🏁", "main() returned - program ends, JVM shuts down"]);
  else if (cf.length > pf.length) out.push(["📥", `Entered ${cf[0].method}() - new frame on the stack`]);
  else if (cf.length < pf.length) out.push(["📤", `Returned to ${cf[0] ? cf[0].method + "()" : "caller"} - frame popped`]);
  const pr = [...pf].reverse(), cr = [...cf].reverse();
  cr.forEach((f, idx) => {
    const old = pr[idx];
    if (!old || old.method !== f.method) return;
    const om = Object.fromEntries((old.locals || []).map((l) => [l.name, l]));
    (f.locals || []).forEach((l) => {
      const o = om[l.name];
      const nv = fmtVal(l.v);
      if (!o) out.push(["🆕", l.v && l.v.ref ? `${l.name} (${SHORT(l.type)}) now points to heap object ${l.v.ref}` : `${SHORT(l.type)} ${l.name} = ${nv} stored in the stack frame`]);
      else if (fmtVal(o.v) !== nv) out.push(["✏️", `${l.name}: ${fmtVal(o.v)} → ${nv}`]);
    });
  });
  const ph = prev.heap || {}, ch = cur.heap || {};
  let born = 0;
  Object.keys(ch).forEach((id) => {
    if (!ph[id] && born < 4) {
      born++;
      const o = ch[id];
      out.push([o.kind === "string" ? "🔤" : "🧱", o.kind === "string" ? `String "${o.str}" on the heap (${id})` : `new ${heapLabel(o)} object on the heap (${id})`]);
    }
  });
  Object.keys(ch).forEach((id) => {
    const a = ph[id], b = ch[id];
    if (!a || !b) return;
    if (b.fields && a.fields) {
      const am = Object.fromEntries(a.fields.map((f) => [f.name, fmtVal(f.v)]));
      b.fields.forEach((f) => { if (am[f.name] !== undefined && am[f.name] !== fmtVal(f.v)) out.push(["🔧", `${heapLabel(b)} ${id}.${f.name}: ${am[f.name]} → ${fmtVal(f.v)}`]); });
    }
    if (b.items && a.items && JSON.stringify(a.items) !== JSON.stringify(b.items)) out.push(["🗃️", `${heapLabel(b)} ${id} contents changed`]);
    if (b.kind === "thread" && a.status !== b.status) out.push(["🧵", `${b.name}: ${a.status} → ${b.status}`]);
  });
  Object.keys(ph).forEach((id) => {
    if (!ch[id] && ph[id].kind !== "string" && ph[id].kind !== "box" && cur.ev !== "end") out.push(["🗑️", `${heapLabel(ph[id])} ${id} is unreachable from here (garbage collector may reclaim it)`]);
  });
  const ps = Object.fromEntries((prev.statics || []).map((s) => [s.cls + "." + s.name, fmtVal(s.v)]));
  (cur.statics || []).forEach((s) => {
    const k = s.cls + "." + s.name;
    if (ps[k] !== undefined && ps[k] !== fmtVal(s.v)) out.push(["🏛️", `static ${k}: ${ps[k]} → ${fmtVal(s.v)} (one copy shared by all objects)`]);
  });
  if (cur.out) out.push(["🖨️", `printed: ${cur.out.replace(/\n$/, "").replace(/\n/g, " ⏎ ")}`]);
  if (!out.length) out.push(["➡️", `Line ${prev.line} ran without changing memory`]);
  return out.slice(0, 9);
}

function valHtml(type, v) {
  if (!v) return `<span class="xv na">?</span>`;
  if (v.null) return `<span class="xv nul">null</span>`;
  if (v.na) return `<span class="xv na">?</span>`;
  if (v.ref) return `<span class="xv ref" data-to="${esc(v.ref)}"><i class="dot"></i>${esc(v.ref)}</span>`;
  return `<span class="xv prim" data-bin="${esc(SHORT(type))}|${esc(v.p)}" title="click: see the bits">${esc(v.p)}</span>`;
}

function heapObjHtml(id, o, fresh) {
  const k = o.kind;
  let body = "";
  if (k === "string") body = `<div class="hstr" data-str="${esc(o.str)}" title="click: see the characters">"${esc(o.str)}"</div>`;
  else if (k === "array" || k === "list") body = `<div class="harr">${(o.items || []).map((v, i) => `<div class="hc"><small>[${i}]</small>${valHtml(SHORT(o.type).replace(/\[\]$/, ""), v)}</div>`).join("")}${(o.len || 0) > (o.items || []).length ? `<div class="hc more">+${o.len - o.items.length}</div>` : ""}</div><div class="hlen">length ${o.len ?? (o.items || []).length}</div>`;
  else if (k === "box") body = `<div class="hbox">value ${valHtml(SHORT(o.type) === "Integer" ? "int" : SHORT(o.type) === "Double" ? "double" : SHORT(o.type) === "Character" ? "char" : "long", { p: o.p })}</div>`;
  else if (k === "enum") body = `<div class="hbox">name ${esc(o.name)} · ordinal ${esc(o.ordinal)}</div>`;
  else if (k === "thread") body = `<div class="hbox">${esc(o.name)} <span class="tst ${esc(o.status)}">${esc(o.status)}</span></div>`;
  else if (k === "map") body = `<div class="hbox">size ${esc(o.len)}</div>${(o.entries || []).map(([a, b]) => `<div class="hf"><span>${valHtml("", a)}</span><span>${valHtml("", b)}</span></div>`).join("")}`;
  else body = (o.fields || []).map((f) => `<div class="hf"><span class="fn">${esc(f.name)}</span><span class="ft">${esc(SHORT(f.type))}</span>${valHtml(f.type, f.v)}</div>`).join("") || `<div class="hbox muted">no fields shown</div>`;
  return `<div class="hobj k-${k} ${fresh ? "fresh" : ""}" data-hid="${esc(id)}"><div class="hh"><b>${esc(SHORT(o.type))}</b><span>${esc(id)}</span></div>${body}</div>`;
}

export function mountXray(root, trace, opts = {}) {
  const steps = (trace && trace.steps) || [];
  const src = String((trace && trace.source) || "").split("\n");
  const beats = opts.beats || {};
  const byteMap = {};
  ((trace && trace.classes) || []).forEach((c) => (c.methods || []).forEach((m) => (m.code || []).forEach((ins) => {
    if (ins.line == null) return;
    const k = `${c.name}:${ins.line}`;
    (byteMap[k] = byteMap[k] || { m: `${m.name}${m.desc ? "" : ""}`, list: [] }).list.push(ins);
  })));
  const firstSeen = {};
  steps.forEach((s, i) => Object.keys(s.heap || {}).forEach((id) => { if (firstSeen[id] == null) firstSeen[id] = i; }));
  let i = 0, timer = null, speed = 1;

  if (!steps.length) {
    root.innerHTML = `<div class="xr empty">${trace && trace.error ? esc(trace.error) : "No trace available yet."}</div>`;
    return { destroy() {}, go() {} };
  }

  root.innerHTML = `<div class="xr ${opts.compact ? "compact" : ""}" tabindex="0">
    <div class="xr-bar">
      <div class="xr-title">🔬 ${esc(opts.title || trace.file || "X-ray")}</div>
      <div class="xr-ctl">
        <button data-a="first" title="Restart">⏮</button><button data-a="prev" title="Back (←)">◀</button>
        <button data-a="play" class="play" title="Play / pause (space)">▶</button>
        <button data-a="next" title="Step (→)">▶|</button><button data-a="last" title="End">⏭</button>
        <button data-a="speed" class="spd">1x</button>
      </div>
      <div class="xr-count"></div>
    </div>
    <input class="xr-scrub" type="range" min="0" max="${steps.length - 1}" value="0" aria-label="step"/>
    <div class="xr-grid">
      <div class="xr-src"></div>
      <div class="xr-mid"><div class="xr-story"></div><div class="xr-comp"></div></div>
      <div class="xr-mem"><div class="xr-memin"><svg class="xr-arrows"></svg><div class="xr-stack"></div><div class="xr-heap"></div><div class="xr-statics"></div></div></div>
    </div>
    <div class="xr-out"><div class="xr-oh">console</div><pre></pre></div>
    <div class="xr-pop" hidden></div>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const X = $(".xr");
  const scrub = $(".xr-scrub");

  $(".xr-src").innerHTML = src.map((l, n) => `<div class="sl" data-l="${n + 1}"><span class="no">${n + 1}</span><span class="cd">${highlightLine(l) || " "}</span>${beats[n + 1] ? `<span class="bt" title="${esc(beats[n + 1])}">💡</span>` : ""}</div>`).join("");

  function drawArrows() {
    const wrap = $(".xr-memin");
    const svg = $(".xr-arrows");
    if (!wrap || !svg) return;
    const W = wrap.getBoundingClientRect();
    const k = W.width / (wrap.offsetWidth || W.width) || 1;
    svg.setAttribute("width", wrap.scrollWidth);
    svg.setAttribute("height", wrap.scrollHeight);
    let paths = `<defs><marker id="xah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--yl)"/></marker></defs>`;
    wrap.querySelectorAll(".xv.ref").forEach((r) => {
      const t = wrap.querySelector(`.hobj[data-hid="${CSS.escape(r.dataset.to)}"]`);
      if (!t) return;
      const a = r.querySelector(".dot").getBoundingClientRect();
      const b = t.getBoundingClientRect();
      const x1 = (a.left + a.width / 2 - W.left) / k, y1 = (a.top + a.height / 2 - W.top) / k;
      const left = (b.left - W.left) / k > x1;
      const x2 = (left ? b.left - W.left : b.right - W.left) / k, y2 = (b.top - W.top) / k + 14;
      const bend = left ? 60 : -60;
      const same = r.closest(".hobj") === t;
      if (same) return;
      const fromHeap = !!r.closest(".hobj");
      const d = fromHeap && !left ? `M${x1} ${y1} C ${x1 + 50} ${y1}, ${x2 + 50} ${y2}, ${x2 + 2} ${y2}` : `M${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2 + (left ? -2 : 2)} ${y2}`;
      paths += `<path d="${d}" marker-end="url(#xah)"/>`;
    });
    svg.innerHTML = paths;
  }

  function render() {
    const s = steps[i];
    const prev = steps[i - 1];
    scrub.value = i;
    $(".xr-count").innerHTML = `step <b>${i + 1}</b> / ${steps.length}${s.thread && s.thread !== "main" ? ` · <span class="thr">🧵 ${esc(s.thread)}</span>` : ""}${s.ev && s.ev !== "step" ? ` · <span class="ev ev-${s.ev}">${s.ev}</span>` : ""}`;
    root.querySelectorAll(".sl").forEach((el) => el.classList.remove("next", "ran"));
    const nx = root.querySelector(`.sl[data-l="${s.line}"]`);
    if (nx) {
      nx.classList.add("next");
      const box = $(".xr-src");
      const top = nx.offsetTop - box.clientHeight / 2;
      box.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
    if (prev && prev.line !== s.line) root.querySelector(`.sl[data-l="${prev.line}"]`)?.classList.add("ran");

    const story = narrate(prev, s, src);
    const beatPrev = prev && beats[prev.line];
    const beatNext = beats[s.line];
    $(".xr-story").innerHTML = `<div class="xh">${prev ? `What line ${prev.line} just did` : "Start"}</div>${beatPrev ? `<div class="beat">💡 ${esc(beatPrev)}</div>` : ""}<ul>${story.map(([ic, t], k) => `<li style="--i:${k}"><span>${ic}</span>${esc(t)}</li>`).join("")}</ul>`;

    const line = src[s.line - 1] || "";
    const toks = lexLine(line);
    const bc = byteMap[`${s.cls}:${s.line}`];
    $(".xr-comp").innerHTML = `<div class="xh">Next: line ${s.line}${s.method ? ` in ${esc(s.method)}()` : ""}</div>${beatNext ? `<div class="beat nextb">👉 ${esc(beatNext)}</div>` : ""}
      <div class="sub">1 · Lexer splits it into tokens</div>
      <div class="toks">${toks.map((t) => `<span class="tok t-${t.kind}" title="${esc(LEX_INFO[t.kind] || "")}"><b>${esc(t.v)}</b><small>${t.kind}</small></span>`).join("") || `<span class="muted">blank line</span>`}</div>
      <div class="sub">2 · javac turned it into bytecode</div>
      <div class="bcode">${bc ? bc.list.slice(0, 14).map((b) => `<div class="ins"><span class="pc">${b.pc}</span><b>${esc(b.op)}</b><span class="arg">${esc(b.arg || "")}</span><small>${esc(b.note || "")}</small><em>${esc(explainOp(b.op))}</em></div>`).join("") + (bc.list.length > 14 ? `<div class="muted">+${bc.list.length - 14} more</div>` : "") : `<div class="muted">No instructions for this line (declarations and braces shape the class file, they do not run).</div>`}</div>`;

    $(".xr-stack").innerHTML = `<div class="mh2">STACK <small>one frame per active method call</small></div>${(s.frames || []).map((f, fi) => `<div class="frm ${fi === 0 ? "top" : ""}"><div class="fh"><b>${esc(f.method)}()</b><span>${esc(SHORT(f.cls))} · line ${f.line}</span></div>${(f.locals || []).map((l) => {
      const pfs = (prev && prev.frames) || [];
      const was = pfs[pfs.length - (s.frames.length - fi)];
      const ov = was && was.method === f.method && (was.locals || []).find((x) => x.name === l.name);
      const changed = !ov || fmtVal(ov.v) !== fmtVal(l.v);
      return `<div class="loc ${changed && prev ? "chg" : ""}"><span class="lt">${esc(SHORT(l.type))}</span><span class="ln2">${esc(l.name)}</span>${valHtml(l.type, l.v)}</div>`;
    }).join("") || `<div class="loc muted">no local variables yet</div>`}</div>`).join("")}`;

    const ids = Object.keys(s.heap || {}).sort((a, b) => firstSeen[a] - firstSeen[b]);
    $(".xr-heap").innerHTML = `<div class="mh2">HEAP <small>objects live here, variables only hold references</small></div><div class="hgrid">${ids.map((id) => heapObjHtml(id, s.heap[id], prev && !(prev.heap || {})[id])).join("") || `<div class="muted">empty</div>`}</div>`;
    $(".xr-statics").innerHTML = (s.statics || []).length ? `<div class="mh2">CLASS AREA <small>static fields, one copy per class</small></div>${s.statics.map((st) => `<div class="loc"><span class="lt">${esc(SHORT(st.type))}</span><span class="ln2">${esc(SHORT(st.cls))}.${esc(st.name)}</span>${valHtml(st.type, st.v)}</div>`).join("")}` : "";

    let printed = "";
    for (let k = 0; k <= i; k++) printed += steps[k].out || "";
    const pre = $(".xr-out pre");
    const fresh = s.out || "";
    pre.innerHTML = esc(printed.slice(0, printed.length - fresh.length)) + (fresh ? `<span class="fresh">${esc(fresh)}</span>` : "") + (i === steps.length - 1 && trace.truncated ? `\n<span class="muted">(trace shortened)</span>` : "");
    pre.scrollTop = pre.scrollHeight;
    $(".play").textContent = timer ? "⏸" : "▶";
    requestAnimationFrame(drawArrows);
    opts.onStep && opts.onStep(i, s);
  }

  function go(n) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    render();
  }
  function stop() { clearInterval(timer); timer = null; }
  function play() {
    if (timer) { stop(); render(); return; }
    if (i >= steps.length - 1) i = 0;
    timer = setInterval(() => { if (i >= steps.length - 1) { stop(); render(); } else go(i + 1); }, 1100 / speed);
    render();
  }

  X.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    const pop = $(".xr-pop");
    if (b) {
      const a = b.dataset.a;
      if (a === "first") { stop(); go(0); }
      if (a === "prev") { stop(); go(i - 1); }
      if (a === "next") { stop(); go(i + 1); }
      if (a === "last") { stop(); go(steps.length - 1); }
      if (a === "play") play();
      if (a === "speed") {
        speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1;
        b.textContent = speed + "x";
        if (timer) { stop(); play(); }
      }
      return;
    }
    const sl = e.target.closest(".sl");
    if (sl) {
      const L = +sl.dataset.l;
      stop();
      let j = steps.findIndex((st, k) => k > i && st.line === L);
      if (j < 0) j = steps.findIndex((st) => st.line === L);
      if (j >= 0) go(j);
      return;
    }
    const bin = e.target.closest("[data-bin]");
    const str = e.target.closest("[data-str]");
    if (bin || str) {
      const html = bin ? binaryCard(...bin.dataset.bin.split(/\|(.*)/s).slice(0, 2)) : stringCard(str.dataset.str);
      if (!html) return;
      pop.innerHTML = `<button class="px">✕</button>${html}`;
      pop.hidden = false;
      const R = X.getBoundingClientRect();
      const r = (bin || str).getBoundingClientRect();
      const k = R.width / (X.offsetWidth || R.width) || 1;
      pop.style.left = Math.max(8, Math.min(R.width / k - 440, (r.left - R.left) / k - 180)) + "px";
      pop.style.top = (r.bottom - R.top) / k + 8 + "px";
      return;
    }
    if (!e.target.closest(".xr-pop") || e.target.closest(".px")) pop.hidden = true;
  });
  scrub.addEventListener("input", () => { stop(); go(+scrub.value); });
  X.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { stop(); go(i + 1); }
    else if (e.key === "ArrowLeft") { stop(); go(i - 1); }
    else if (e.key === " ") play();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  const onResize = () => drawArrows();
  window.addEventListener("resize", onResize);
  $(".xr-mem").addEventListener("scroll", drawArrows);
  go(opts.start || 0);
  if (opts.autoplay) play();
  return { go, play, stop, destroy() { stop(); window.removeEventListener("resize", onResize); root.innerHTML = ""; } };
}
