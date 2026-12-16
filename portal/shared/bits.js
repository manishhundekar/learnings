import { esc } from "./java.js";
import { intBits, floatParts, exactDecimal, hexOf, utf8Bytes } from "./binary.js";
import { renderVisual } from "./vis.js";

const HELLO_HEAD = "cafebabe00000041001d0a000200030700040c000500060100106a6176612f6c616e672f4f626a6563740100063c696e69743e01000328295609000800090700";
const WIDTH = { byte: 8, short: 16, int: 32, long: 64 };
const CP = { 1: ["Utf8", -1], 3: ["Integer", 4], 4: ["Float", 4], 5: ["Long", 8], 6: ["Double", 8], 7: ["Class", 2], 8: ["String", 2], 9: ["Fieldref", 4], 10: ["Methodref", 4], 11: ["InterfaceMethodref", 4], 12: ["NameAndType", 4], 15: ["MethodHandle", 3], 16: ["MethodType", 2], 17: ["Dynamic", 4], 18: ["InvokeDynamic", 4], 19: ["Module", 2], 20: ["Package", 2] };

export function classSegments(hex) {
  const b = (hex.match(/../g) || []).map((x) => parseInt(x, 16));
  const segs = [];
  const add = (n, label, info, cls) => { if (b.length) segs.push({ bytes: b.splice(0, n), label, info, cls }); };
  add(4, "magic", "0xCAFEBABE: every .class file starts with these 4 bytes so the JVM knows it is bytecode", "mg");
  add(2, "minor", "minor version", "vr");
  const major = b.length >= 2 ? b[0] * 256 + b[1] : 0;
  add(2, "major", `major version ${major} = Java ${major - 44}. An older JVM refuses newer class files`, "vr");
  const cpc = b.length >= 2 ? b[0] * 256 + b[1] : 0;
  add(2, "cp count", `constant pool has ${cpc - 1} entries: names, strings, method references`, "cc");
  let idx = 1;
  while (b.length) {
    const tag = b[0];
    const t = CP[tag];
    if (!t) break;
    let n = t[1] + 1;
    let info = `#${idx} ${t[0]}`;
    if (t[1] === -1) {
      const len = b.length >= 3 ? b[1] * 256 + b[2] : 0;
      n = 3 + len;
      info += ` "${String.fromCharCode(...b.slice(3, Math.min(b.length, 3 + len)))}" (${len} bytes of text)`;
    }
    add(Math.min(n, b.length), `#${idx}`, info, "cp" + (idx % 4));
    idx += tag === 5 || tag === 6 ? 2 : 1;
  }
  return segs;
}

const TABS = [["int", "🔢 Integers"], ["ops", "⚙️ Bitwise"], ["chr", "🔤 Characters"], ["flt", "🌊 Decimals"], ["cls", "📦 .class bytes"], ["obj", "🧮 Object size"]];

export function mountBits(root, opts = {}) {
  const st = { tab: opts.tab || "int", type: "byte", val: 127n, a: 12, b: 10, op: "&", text: "Hi ₹😀", fv: "0.1", fw: 64, flash: "", obj: { int: 2, double: 1, boolean: 1, ref: 2, long: 0, char: 0 } };
  root.innerHTML = `<div class="bl" tabindex="0"><div class="bl-tabs">${TABS.map(([k, l]) => `<button data-t="${k}">${l}</button>`).join("")}</div><div class="bl-body"></div></div>`;
  const body = root.querySelector(".bl-body");

  function bitRow(bits, opt = {}) {
    const groups = [];
    for (let i = 0; i < bits.length; i += 8) groups.push(bits.slice(i, i + 8));
    return `<div class="bytes ${opt.cls || ""}">${groups.map((g, gi) => `<div class="byte">${[...g].map((c, bi) => {
      const pos = gi * 8 + bi;
      return `<span class="bit b${c} ${pos === 0 && opt.sign ? "sign" : ""}" ${opt.click ? `data-bit="${pos}"` : ""} title="2^${bits.length - 1 - pos}">${c}</span>`;
    }).join("")}</div>`).join("")}</div>`;
  }

  function vInt() {
    const w = WIDTH[st.type];
    const bits = intBits(st.val, w);
    const max = (1n << BigInt(w - 1)) - 1n, min = -(1n << BigInt(w - 1));
    const neg = st.val < 0n;
    const abs = intBits(-st.val, w);
    const flip = [...abs].map((c) => (c === "1" ? "0" : "1")).join("");
    return `<div class="bl-row"><div class="seg">${Object.keys(WIDTH).map((t) => `<button data-type="${t}" class="${st.type === t ? "on" : ""}">${t}</button>`).join("")}</div>
      <input class="bl-in" data-k="val" value="${st.val}" inputmode="numeric"/>
      <div class="seg">${[["inc", "+1"], ["dec", "-1"], ["shl", "<< 1"], ["shr", ">> 1"], ["ushr", ">>> 1"], ["not", "~"], ["neg", "-x"]].map(([k, l]) => `<button data-op1="${k}">${l}</button>`).join("")}</div></div>
      <div class="bl-big ${st.flash ? "flash" : ""}">${bitRow(bits, { sign: true, click: true })}</div>
      <div class="bl-meta"><span>decimal <b>${st.val}</b></span><span>hex <b>0x${hexOf(bits)}</b></span><span>range <b>${min} .. ${max}</b></span><span>${w / 8} byte${w > 8 ? "s" : ""} in memory</span>${st.flash ? `<span class="warn">⚠️ ${esc(st.flash)}</span>` : ""}</div>
      ${neg ? `<div class="bl-twos"><div class="xh">Two's complement: how ${st.val} is stored</div><div><small>1. ${-st.val} in binary</small>${bitRow(abs)}</div><div><small>2. flip every bit</small>${bitRow(flip)}</div><div><small>3. add 1</small>${bitRow(bits, { sign: true })}</div></div>` : `<div class="bl-tip">💡 Click any bit to flip it. Try <b>byte 127</b> then <b>+1</b>: the sign bit flips and you get -128 (overflow wraps around, no error).</div>`}
      <pre class="bl-java">${esc(`${st.type} x = ${st.val}${st.type === "long" ? "L" : ""};   // ${bits.match(/.{1,8}/g).join(" ")}`)}</pre>`;
  }

  function vOps() {
    const a = BigInt.asIntN(32, BigInt(st.a)), b = BigInt.asIntN(32, BigInt(st.b));
    const sh = Number(b & 31n);
    const r = { "&": a & b, "|": a | b, "^": a ^ b, "<<": BigInt.asIntN(32, a << BigInt(sh)), ">>": a >> BigInt(sh), ">>>": BigInt.asIntN(32, BigInt.asUintN(32, a) >> BigInt(sh)) }[st.op];
    const uses = { "&": "x & 1 == 1 means odd · mask out bits", "|": "turn flags ON: perms | WRITE", "^": "toggle bits · a ^ a == 0 · swap trick", "<<": "x << n multiplies by 2^n", ">>": "x >> n divides by 2^n, keeps the sign", ">>>": "unsigned shift: zeros enter from the left (used in hashing)" };
    return `<div class="bl-row"><label>a <input class="bl-in sm" data-k="a" value="${st.a}"/></label><div class="seg">${Object.keys(uses).map((o) => `<button data-bop="${esc(o)}" class="${st.op === o ? "on" : ""}">${esc(o)}</button>`).join("")}</div><label>b <input class="bl-in sm" data-k="b" value="${st.b}"/></label></div>
      <div class="bl-ops"><div><b>a</b>${bitRow(intBits(a, 32), { sign: true })}<span>${a}</span></div><div><b>b</b>${bitRow(intBits(b, 32), { sign: true })}<span>${b}</span></div><div class="res"><b>a ${esc(st.op)} b</b>${bitRow(intBits(r, 32), { sign: true })}<span>${r}</span></div></div>
      <div class="bl-tip">💡 ${esc(uses[st.op])}</div>`;
  }

  function vChr() {
    const units = [];
    for (let k = 0; k < st.text.length; k++) units.push(st.text.charCodeAt(k));
    const cps = [...st.text];
    return `<div class="bl-row"><input class="bl-in wide" data-k="text" value="${esc(st.text)}"/></div>
      <div class="bl-meta"><span>length() = <b>${st.text.length}</b> UTF-16 chars</span><span>codePoints = <b>${cps.length}</b></span><span>UTF-8 bytes = <b>${utf8Bytes(st.text).length}</b></span></div>
      <div class="chtab">${cps.map((c) => {
        const cu = [];
        for (let k = 0; k < c.length; k++) cu.push(c.charCodeAt(k));
        const u8 = utf8Bytes(c);
        return `<div class="chc ${cu.length > 1 ? "pair" : ""}"><div class="g">${esc(c)}</div><small>U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}</small>${cu.map((u) => `<div class="cu"><span>char ${u}</span>${bitRow(intBits(u, 16))}</div>`).join("")}<div class="u8">UTF-8: ${u8.map((x) => x.toString(16).toUpperCase().padStart(2, "0")).join(" ")}</div>${cu.length > 1 ? `<em>surrogate pair: 2 chars!</em>` : ""}</div>`;
      }).join("")}</div>
      <div class="bl-tip">💡 Java char = 16 bits (UTF-16). 'A' is 65. Emoji need 2 chars, so "😀".length() is 2. Files on disk usually use UTF-8 (1 to 4 bytes per character).</div>`;
  }

  function vFlt() {
    const x = Number(st.fv);
    const f = floatParts(isNaN(x) ? 0 : x, st.fw);
    return `<div class="bl-row"><input class="bl-in" data-k="fv" value="${esc(st.fv)}"/><div class="seg"><button data-fw="32" class="${st.fw === 32 ? "on" : ""}">float</button><button data-fw="64" class="${st.fw === 64 ? "on" : ""}">double</button></div><div class="seg"><button data-fset="0.1">0.1</button><button data-fset="0.30000000000000004">0.1 + 0.2</button><button data-fset="-2.5">-2.5</button><button data-fset="1e308">huge</button></div></div>
      <div class="fbits big"><span class="fs" title="sign">${f.sign}</span><span class="fe" title="exponent">${f.exp}</span><span class="fm" title="fraction">${f.mant}</span></div>
      <div class="bl-meta"><span class="fs">sign: ${f.sign === "1" ? "negative" : "positive"}</span><span class="fe">exponent: ${parseInt(f.exp, 2)} - ${f.bias} = ${f.expVal}</span><span class="fm">fraction: ${f.mant.length} bits</span></div>
      <div class="bl-exact">Really stored: <b>${esc(exactDecimal(f.stored, st.fw === 32 ? 30 : 55))}</b></div>
      <div class="bl-tip">💡 0.1 + 0.2 == 0.3 is <b>false</b> in Java: both sides are rounded binary fractions. Use <code>BigDecimal</code> or whole paise (long) for money.</div>`;
  }

  function vCls() {
    const segs = classSegments(opts.classHead || HELLO_HEAD);
    return `<div class="bl-tip">The first bytes of a real <b>${esc(opts.className || "Hello")}.class</b> made by javac 21. Hover a group to decode it.</div>
      <div class="hexdump">${segs.map((s, i) => `<span class="hs ${s.cls}" title="${esc(s.info)}" style="--i:${i}"><b>${s.bytes.map((x) => x.toString(16).padStart(2, "0")).join(" ")}</b><small>${esc(s.label)}</small></span>`).join("")}</div>
      <div class="hexinfo">${segs.slice(0, 7).map((s) => `<div class="${s.cls}"><b>${esc(s.label)}</b> ${esc(s.info)}</div>`).join("")}</div>
      ${renderVisual({ type: "flow", steps: [{ i: "✍️", t: ".java", s: "text you type" }, { i: "🔍", t: "lexer", s: "tokens" }, { i: "🌳", t: "parser", s: "syntax tree" }, { i: "🧪", t: "checker", s: "types, rules" }, { i: "📦", t: ".class", s: "bytecode" }, { i: "🚚", t: "class loader", s: "into JVM" }, { i: "🛡️", t: "verifier", s: "safety check" }, { i: "⚡", t: "interpreter + JIT", s: "to CPU code" }] })}`;
  }

  function vObj() {
    const SZ = { int: 4, long: 8, double: 8, boolean: 1, char: 2, ref: 4 };
    let used = 12;
    const parts = [{ n: "header", s: 12, c: "hd" }];
    Object.entries(st.obj).sort((a, b) => SZ[b[0]] - SZ[a[0]]).forEach(([k, c]) => { for (let j = 0; j < c; j++) { parts.push({ n: k, s: SZ[k], c: "f-" + k }); used += SZ[k]; } });
    const total = Math.ceil(used / 8) * 8;
    if (total > used) parts.push({ n: "padding", s: total - used, c: "pad" });
    return `<div class="bl-row">${Object.keys(SZ).map((k) => `<div class="cnt"><span>${k === "ref" ? "reference" : k} (${SZ[k]}B)</span><button data-om="${k}">-</button><b>${st.obj[k]}</b><button data-op="${k}">+</button></div>`).join("")}</div>
      <div class="objbar">${parts.map((p, i) => `<div class="ob ${p.c}" style="flex:${p.s};--i:${i}" title="${p.n} ${p.s} bytes"><small>${p.n}</small><b>${p.s}</b></div>`).join("")}</div>
      <div class="bl-meta"><span>header 12 B (mark word 8 + class pointer 4)</span><span>fields ${used - 12} B</span><span>object size <b>${total} bytes</b> (rounded to 8)</span></div>
      ${renderVisual({ type: "bars", unit: "bytes", rows: [["int", 4, "raw value on the stack"], ["Integer", 16, "header + int + padding"], ["int[10]", 56, "16 header + 40 data"], ["String hi", 40, "String 24 + byte[] 16"]] })}
      <div class="bl-tip">💡 Typical 64-bit HotSpot with compressed pointers. A boxed Integer costs 4x an int, which is why int[] beats ArrayList&lt;Integer&gt; for big data.</div>`;
  }

  const VIEWS = { int: vInt, ops: vOps, chr: vChr, flt: vFlt, cls: vCls, obj: vObj };
  function render() {
    root.querySelectorAll(".bl-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === st.tab));
    const active = document.activeElement;
    const focusKey = active && active.dataset && active.dataset.k;
    const caret = focusKey ? active.selectionStart : null;
    body.innerHTML = `<div class="bl-view v-${st.tab}">${VIEWS[st.tab]()}</div>`;
    if (focusKey) {
      const el = body.querySelector(`[data-k="${focusKey}"]`);
      if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch {} }
    }
  }
  function setVal(v) {
    const w = WIDTH[st.type];
    const wrapped = BigInt.asIntN(w, v);
    st.flash = wrapped !== v ? `overflow: ${v} does not fit in a ${st.type}, it wrapped to ${wrapped}` : "";
    st.val = wrapped;
  }

  root.addEventListener("click", (e) => {
    const t = e.target.closest("button, .bit");
    if (!t) return;
    const d = t.dataset;
    if (d.t) st.tab = d.t;
    else if (d.type) { st.type = d.type; setVal(st.val); st.flash = ""; }
    else if (d.bit != null && st.tab === "int") {
      const w = WIDTH[st.type];
      const bits = [...intBits(st.val, w)];
      bits[+d.bit] = bits[+d.bit] === "1" ? "0" : "1";
      st.val = BigInt.asIntN(w, BigInt("0b" + bits.join("")));
      st.flash = "";
    } else if (d.op1) {
      const w = WIDTH[st.type];
      const v = st.val;
      const ops = { inc: v + 1n, dec: v - 1n, shl: v << 1n, shr: v >> 1n, ushr: BigInt.asUintN(w < 32 ? 32 : w, v) >> 1n, not: ~v, neg: -v };
      setVal(ops[d.op1]);
    } else if (d.bop) st.op = d.bop;
    else if (d.fw) st.fw = +d.fw;
    else if (d.fset) st.fv = d.fset;
    else if (d.op) st.obj[d.op] = Math.min(8, st.obj[d.op] + 1);
    else if (d.om) st.obj[d.om] = Math.max(0, st.obj[d.om] - 1);
    else return;
    render();
  });
  root.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.k;
    if (!k) return;
    const v = e.target.value;
    if (k === "val") { try { if (/^-?\d+$/.test(v.trim())) setVal(BigInt(v.trim())); else return; } catch { return; } }
    else if (k === "a" || k === "b") { if (!/^-?\d+$/.test(v.trim())) return; st[k] = parseInt(v, 10); }
    else if (k === "text") st.text = v || " ";
    else if (k === "fv") st.fv = v;
    render();
  });
  root.addEventListener("keydown", (e) => { if (e.target.closest("input")) e.stopPropagation(); });
  render();
  return { destroy() { root.innerHTML = ""; }, tab(t) { st.tab = t; render(); } };
}
