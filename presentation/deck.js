(() => {
  const C = window.COURSE;
  const J = window.JQ;
  const CAFE = C.cafe || [];
  const esc = J.esc;
  const hl = J.highlightJava;
  const PAL = ["#7c5cff", "#22d3ee", "#ff5c8a", "#ffb020", "#22c55e", "#3fa9ff", "#c084fc", "#f97316", "#14b8a6", "#e879f9", "#facc15", "#38bdf8"];
  const STAGE = { javac: "⚙️", JVM: "☕", Memory: "🧠", Bytes: "🔢", GC: "🧹", Threads: "🧵", Linker: "🔗", ClassLoader: "📥", Runtime: "🏃", CPU: "🖥️" };
  const STAGE_HINT = { javac: "the compiler", JVM: "the virtual machine", Memory: "stack and heap", Bytes: "the raw bits", GC: "the cleaner", Threads: "workers in parallel", Linker: "wiring things up", ClassLoader: "loading classes", Runtime: "while it runs", CPU: "the hardware" };
  const KIND = { cover: "Cover", pic: "Picture", code: "In code", list: "Bytecode", sim: "Live café", diff: "The code", quiz: "Quiz", recap: "Recap", finale: "Finale" };
  const SEC = { start: ["🚪", "Start"], concepts: ["💡", "Concepts"], cafe: ["🧪", "Use case"], quiz: ["🙋", "Quiz"], wrap: ["🏁", "Wrap up"] };
  const FX = { cover: "warp", pic: "rise", code: "slide", list: "slide", sim: "zoom", quiz: "flip", recap: "zoom", finale: "warp" };
  const TOPICS = C.topics;
  const EMBED = new URLSearchParams(location.search).has("embed");
  const HTTP = location.protocol.startsWith("http");
  const KEY = "deck-last";
  const $ = (s) => document.querySelector(s);
  const acc = (id) => PAL[(id + PAL.length - 1) % PAL.length];
  const pad = (n) => String(n).padStart(2, "0");
  const badge = (t) => pad(t.id);
  const tname = (t) => (t.id ? `Topic ${pad(t.id)}` : "Warm-up");
  const NT = TOPICS.filter((t) => t.id > 0).length;
  const LAST = TOPICS[TOPICS.length - 1];
  const RICH = /\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*\(\)|\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w+)+\b|\b[a-z]+[A-Z]\w*\b/g;
  const rich = (s) => esc(s).replace(RICH, (m) => `<code>${m}</code>`);
  const IDEAS = TOPICS.reduce((a, t) => a + t.slides.length, 0);

  const S = [];
  const TR = {};
  TOPICS.forEach((t) => {
    const a = S.length;
    const id = `t${t.id}`;
    S.push({ t, sec: "start", id, kind: "cover" });
    t.slides.forEach((c, k) => {
      const b = `${id}-c${k + 1}`;
      S.push({ t, sec: "concepts", id: b, kind: "pic", c, k });
      if (c.code) S.push({ t, sec: "concepts", id: `${b}-code`, kind: "code", c, k });
      (c.listings || []).forEach((l, j) => S.push({ t, sec: "concepts", id: `${b}-list${j + 1}`, kind: "list", c, k, l }));
    });
    if (t.cafe) {
      S.push({ t, sec: "cafe", id: `${id}-cafe`, kind: "sim" });
      S.push({ t, sec: "cafe", id: `${id}-cafe-code`, kind: "diff" });
    }
    if (t.quiz?.length) S.push({ t, sec: "quiz", id: `${id}-quiz`, kind: "quiz" });
    S.push({ t, sec: "wrap", id: `${id}-recap`, kind: "recap" });
    if (t === LAST) S.push({ t, sec: "wrap", id: "finale", kind: "finale" });
    TR[t.id] = [a, S.length - 1];
  });
  const IDX = new Map(S.map((s, i) => [s.id, i]));
  const count = (t) => TR[t.id][1] - TR[t.id][0] + 1;
  const lab = (s) => (s.c ? `${s.k + 1}. ${s.c.title}${s.kind === "pic" ? "" : ` · ${s.kind === "list" ? s.l.title : KIND[s.kind]}`}` : KIND[s.kind]);

  const GROUPS = {};
  function groupsOf(tid) {
    if (GROUPS[tid]) return GROUPS[tid];
    const [a, b] = TR[tid];
    const g = [];
    for (let i = a; i <= b; i++) {
      const s = S[i];
      const key = s.c ? "c" + s.k : s.sec;
      if (!g.length || g[g.length - 1].key !== key) g.push({ key, sec: s.sec, label: s.c ? `${s.k + 1}. ${s.c.title}` : SEC[s.sec][1], icon: s.c?.icon || SEC[s.sec][0], start: i, end: i });
      else g[g.length - 1].end = i;
    }
    return (GROUPS[tid] = g);
  }
  const SECS = {};
  function secsOf(tid) {
    if (SECS[tid]) return SECS[tid];
    const out = [];
    for (const x of groupsOf(tid)) {
      const l = out[out.length - 1];
      if (l && l.sec === x.sec) { l.end = x.end; l.groups.push(x); }
      else out.push({ sec: x.sec, start: x.start, end: x.end, groups: [x] });
    }
    return (SECS[tid] = out);
  }
  const STARTS = TOPICS.flatMap((t) => groupsOf(t.id).map((g) => g.start));

  const wm = (d) => `<div class="wm">${pad(d.t.id)}</div>`;
  const head = (d, kick, title) => `<div class="lh"><span class="lh-n">${badge(d.t)}</span><span class="lh-k">${kick}</span><h2>${title}</h2></div>`;
  const strip = (step) => `<div class="c11">${CAFE.map((c) => `<span class="${c.step === step ? "on" : c.step < step ? "past" : ""}" title="Step ${c.step}: ${esc(c.title)}">${c.icon}</span>`).join("")}</div>`;

  const R = {
    cover: ({ t }) => {
      const ring = t.slides.map((c) => c.icon);
      return `<div class="cover">
        <div class="cv-left"><div class="cv-num">${pad(t.id)}</div>
          <div class="cv-orbit">${ring.map((ic, i) => `<i style="--i:${i};--n:${ring.length}"><span>${ic}</span></i>`).join("")}</div></div>
        <div class="cv-body"><div class="kick">${t.id ? `Topic ${t.id} of ${NT}` : "Warm-up before topic 1"} · ${t.minutes} min</div>
          <h1><span class="bob">${t.icon}</span> ${esc(t.title)}</h1>
          <p class="lead">${esc(t.tagline || "")}</p>
          <div class="agenda">${t.slides.map((c, k) => `<button data-go="t${t.id}-c${k + 1}" style="--i:${k}"><em>${k + 1}</em>${c.icon} ${esc(c.title)}</button>`).join("")}</div>
          ${t.cafe ? `<button class="cv-cafe" data-go="t${t.id}-cafe">🧪 Then the use case: <b>${t.cafe.icon} ${esc(t.cafe.title)}</b></button>` : ""}
        </div></div>`;
    },
    pic: (d) => {
      const c = d.c;
      const pics = c.widget ? `<div class="slot wslot"></div>` : (c.pics || []).map((v) => `<div class="zbox" data-zoom="1.7"><div class="pic-in">${J.renderVisual(v)}</div></div>`).join("");
      const n = c.widget ? 1 : (c.pics || []).length;
      const side = c.rem || c.keys?.length;
      return `${wm(d)}${head(d, `💡 Idea ${d.k + 1} of ${d.t.slides.length} · picture it`, `${c.icon} ${esc(c.title)}`)}
        <p class="idea">${rich(c.idea)}</p>
        <div class="pgrid${n ? "" : " nopic"}${side ? "" : " noside"}${n === 2 ? " two" : ""}">
          ${n ? `<div class="pvis n${n}">${pics}</div>` : ""}
          ${side ? `<div class="pside">${c.rem ? `<div class="prem"><span>🧠 Remember</span><p data-fit="15">${rich(c.rem)}</p></div>` : ""}
            ${c.keys?.length ? `<div class="pkeys fr">${c.keys.map((k, i) => `<div class="pk"><em>${i + 1}</em><p data-fit="13">${rich(k)}</p></div>`).join("")}</div>` : ""}</div>` : ""}
        </div>
        <div class="covers"><small>In the portal</small>${c.covers.map((x) => `<span>${esc(x)}</span>`).join("")}${c.code ? `<span class="nx">next: the code ▶</span>` : ""}</div>`;
    },
    code: (d) => {
      const c = d.c;
      const out = c.out ? c.out.split("\n") : null;
      const [st, mem] = c.mem || [];
      const term = out ? `<div class="win term"><div class="wbar"><span>▶ output</span>${c.nd ? "<em>order may vary</em>" : ""}</div><pre data-fit="15">${out.map((l, i) => `<span class="o" style="--n:${i}">${esc(l) || " "}</span>`).join("")}</pre></div>` : "";
      const trap = c.trap ? `<div class="trap fr"><div class="tk">⚠️ Watch out</div><div class="tb"><pre class="bad" data-fit="11">${hl(c.trap.bad)}</pre><pre class="good" data-fit="11">${hl(c.trap.good)}</pre></div><p data-fit="13">${rich(c.trap.why)}</p></div>` : "";
      return `${wm(d)}${head(d, `💻 Idea ${d.k + 1} of ${d.t.slides.length} · in code`, `${c.icon} ${esc(c.title)}`)}
        <div class="cgrid${term || trap ? "" : " solo"}">
          <div class="win code-win"><div class="wbar"><i></i><i></i><i></i><span>${c.run === false ? "Cafe.java" : "jshell"}</span><em>${c.code.split("\n").length} lines</em></div><pre class="code" data-fit="15">${hl(c.code)}</pre></div>
          ${term || trap ? `<div class="cside">${term}${trap}</div>` : ""}</div>
        ${mem ? `<div class="mem fr"><span class="mi">${STAGE[st] || "▫️"}</span><div><b>${esc(st)}</b><small>${esc(STAGE_HINT[st] || "")}</small></div><p data-fit="15">${rich(mem)}</p></div>` : ""}`;
    },
    list: (d) => {
      const l = d.l;
      return `${wm(d)}${head(d, `🧾 Idea ${d.k + 1} of ${d.t.slides.length} · read it line by line`, `${d.c.icon} ${esc(l.title)}`)}
        <div class="lgrid${l.src ? "" : " solo"}">
          ${l.src ? `<div class="win code-win"><div class="wbar"><i></i><i></i><i></i><span>${esc(l.file)}.java</span><em>source</em></div><pre class="code" data-fit="14">${hl(l.src)}</pre></div>` : ""}
          <div class="win lst"><div class="wbar"><i></i><i></i><i></i><span>${esc(l.title)}</span><em>${l.lines.length} lines</em></div><div class="lrows" data-fit="12">${l.lines.map(([a, b], i) => `<div class="lr${/\);$/.test(a) ? " hd" : ""}" style="--n:${i}"><code>${esc(a)}</code><span>${b ? `➜ ${esc(b)}` : ""}</span></div>`).join("")}</div></div>
        </div>`;
    },
    recap: (d) => {
      const t = d.t;
      const nx = TOPICS[TOPICS.indexOf(t) + 1];
      return `${wm(d)}${head(d, `🏁 ${t.id ? `Topic ${t.id}` : "Warm-up"} recap · ${t.slides.length} ideas`, `${t.icon} What you can now explain`)}
        <div class="rc" style="--c:${t.slides.length > 4 ? 3 : 2}">${t.slides.map((c, k) => `<button class="rci" data-go="t${t.id}-c${k + 1}" style="--n:${k}"><span>${c.icon}</span><div><b>${esc(c.title)}</b><p data-fit="13">${rich(c.rem || c.idea)}</p></div></button>`).join("")}</div>
        ${nx ? `<button class="rc-next" data-go="t${nx.id}">Up next: ${nx.icon} <b>${esc(nx.title)}</b> ▶</button>` : ""}`;
    },
    sim: (d) => {
      const c = d.t.cafe;
      return `${wm(d)}${head(d, `🧪 Use case · Campus Café step ${c.step} of ${CAFE.length} · click around`, `${c.icon} ${esc(c.title)}`)}<div class="cafe-top"><p class="hook">${esc(c.goal || c.story || "")}</p>${strip(c.step)}</div>
        <div class="slot cslot"></div>${HTTP && !EMBED ? `<a class="live" href="../topic/${d.t.id}#cafe" target="_top">⚡ Open it on the portal</a>` : ""}`;
    },
    diff: (d) => {
      const c = d.t.cafe;
      const prev = CAFE.find((x) => x.step === c.step - 1);
      const df = prev ? J.diffHtml(prev.code, c.code, c.lineNotes) : null;
      return `${wm(d)}${head(d, `🔀 Café step ${c.step}${df ? ` · +${df.add} lines, -${df.del} lines` : ""}`, prev ? `🔀 What changed since step ${prev.step}` : "🌱 Where the café starts")}
        <div class="dbox">${df ? df.html : `<div class="diffv"><pre class="code">${hl(c.code)}</pre></div>`}</div>`;
    },
    quiz: (d) => `${wm(d)}${head(d, "🙋 Quick quiz · click an answer", `${d.t.icon} Check yourself`)}<div class="qz" style="--c:${d.t.quiz.length}">${d.t.quiz
      .map((q, qi) => `<div class="qc" data-q="${qi}"><h3 data-fit="14">${esc(q.q)}</h3><div class="qo">${q.options.map((o, oi) => `<button data-qo="${qi}:${oi}"><em>${"ABCD"[oi]}</em><span>${esc(o)}</span></button>`).join("")}</div><div class="qw"></div></div>`)
      .join("")}</div>`,
    finale: () => `<div class="fin"><div class="fin-ring">${TOPICS.map((x, i) => `<span style="--i:${i};--n:${TOPICS.length}"><b>${x.icon}</b></span>`).join("")}</div>
      <div class="fin-txt"><div class="kick">${NT} topics · ${IDEAS} ideas · one café</div><h1>The café is open, and you built it</h1>
      <p class="lead">Every class, loop, thread and generic you met today runs inside one program you can explain line by line.</p>
      ${strip(99)}<div class="fsub">Pick your capstone from the jar</div><div class="jar">${(C.jarProjects || []).map((j, i) => `<div style="--i:${i}"><b>${j.icon}</b>${esc(j.title)}</div>`).join("")}</div></div></div>`
  };

  const MOUNT = {
    pic: (el, d) => (d.c.widget ? J.mountBits(el.querySelector(".wslot"), { tab: d.c.widget }) : null),
    sim: (el, d) => J.mountCafe(el.querySelector(".cslot"), { step: d.t.cafe.step })
  };

  const stage = $("#stage");
  const frame = $("#frame");
  let cur = -1;
  let curEl = null;
  let live = null;
  let range = [0, S.length - 1];
  let ov = null;
  let auto = null;
  let t0 = null;
  let skyColor = PAL[0];

  function fitFrame() {
    const top = $("#hud").offsetHeight + 10;
    const bottom = $("#dock").offsetHeight + 22;
    const side = innerWidth > 900 ? 76 : 12;
    const W = innerWidth - side * 2;
    const H = innerHeight - top - bottom;
    const s = Math.max(0.1, Math.min(W / 1600, H / 900));
    frame.style.transform = `translate(${(innerWidth - 1600 * s) / 2}px, ${top + (H - 900 * s) / 2}px) scale(${s})`;
  }

  function fitText(x) {
    x.style.fontSize = "";
    x.classList.add("fitting");
    const min = +x.dataset.fit || 10;
    let fs = parseFloat(getComputedStyle(x).fontSize);
    for (let k = 0; k < 50 && fs > min && (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2); k++) {
      fs -= 1;
      x.style.fontSize = fs + "px";
    }
    x.classList.remove("fitting");
  }
  function fitZoom(box) {
    const inner = box.firstElementChild;
    if (!inner) return;
    inner.style.zoom = 1;
    const w = inner.scrollWidth;
    const h = inner.scrollHeight;
    if (!w || !h) return;
    const z = Math.min((box.clientWidth - 40) / w, (box.clientHeight - 40) / h, +box.dataset.zoom || 1.6);
    inner.style.zoom = Math.max(0.35, z).toFixed(3);
  }
  function post(el) {
    el.querySelectorAll("pre.code .ln").forEach((l, i) => l.style.setProperty("--n", i));
    el.querySelectorAll("[data-zoom]").forEach(fitZoom);
    el.querySelectorAll("[data-fit]").forEach(fitText);
  }
  function unmount() {
    const w = live;
    live = null;
    if (w) setTimeout(() => Promise.resolve(w).then((x) => x?.destroy?.()).catch(() => {}), 760);
  }

  function go(n, opt = {}) {
    n = Math.max(range[0], Math.min(range[1], n));
    if (n === cur && !opt.force) return;
    const dir = opt.dir ?? (n >= cur ? 1 : -1);
    const d = S[n];
    showDeck();
    unmount();
    const fx = FX[d.kind] || "slide";
    const dc = dir > 0 ? "fwd" : "back";
    [...stage.children].forEach((c) => c !== curEl && c.remove());
    if (curEl) {
      const old = curEl;
      old.className = `slide k-${old.dataset.kind} out fx-${fx} ${dc}`;
      setTimeout(() => old.remove(), 800);
    }
    const el = document.createElement("section");
    el.dataset.kind = d.kind;
    el.className = `slide k-${d.kind} in fx-${fx} ${dc}`;
    el.innerHTML = R[d.kind](d);
    stage.appendChild(el);
    setTimeout(() => el.classList.remove("in"), 900);
    cur = n;
    curEl = el;
    skyColor = acc(d.t.id);
    document.documentElement.style.setProperty("--acc", skyColor);
    if (MOUNT[d.kind]) {
      live = Promise.resolve(MOUNT[d.kind](el, d)).catch(() => null);
      live.then(() => setTimeout(() => el === curEl && dispatchEvent(new Event("resize")), 950));
    }
    post(el);
    if (opt.reveal) el.querySelectorAll(".fr").forEach((f) => f.classList.add("on"));
    hud(d);
    history.replaceState(null, "", location.pathname + location.search + "#" + d.id);
    if (!EMBED) try { localStorage.setItem(KEY, d.id); } catch {}
    if (!t0) t0 = Date.now();
    if (d.kind === "finale") confetti(180);
    if (d.kind === "sim") confetti(60);
  }
  const goId = (id) => { if (IDX.has(id)) { closeOv(); const i = IDX.get(id); if (i >= range[0] && i <= range[1]) go(i); } };

  function cue() {
    const more = !!curEl?.querySelector(".fr:not(.on)");
    document.querySelectorAll("[data-act=next]").forEach((b) => b.classList.toggle("more", more));
    $("#dock .go").textContent = more ? "Reveal ▶" : cur >= range[1] ? "The end" : "Next ▶";
    $("#sideL").classList.toggle("off", cur <= range[0] && !curEl?.querySelector(".fr.on"));
    $("#sideR").classList.toggle("off", cur >= range[1] && !more);
  }
  function next() {
    if (!curEl) return;
    const f = curEl.querySelector(".fr:not(.on)");
    if (f) { f.classList.add("on"); cue(); return; }
    if (cur < range[1]) go(cur + 1, { dir: 1 });
    else stopAuto();
  }
  function prev() {
    if (!curEl) return;
    const on = curEl.querySelectorAll(".fr.on");
    if (on.length) { on[on.length - 1].classList.remove("on"); cue(); return; }
    if (cur > range[0]) go(cur - 1, { dir: -1, reveal: true });
  }
  function nextSec() {
    const i = STARTS.find((x) => x > cur);
    go(i ?? range[1], { dir: 1 });
  }
  function prevSec() {
    const before = STARTS.filter((x) => x < cur);
    const here = STARTS.filter((x) => x <= cur).pop();
    go(here !== undefined && here !== cur ? here : before.length ? before[before.length - 1] : range[0], { dir: -1 });
  }
  function topicJump(step) {
    if (EMBED) return;
    const t = S[cur].t;
    const target = step < 0 && cur !== TR[t.id][0] ? t.id : t.id + step;
    if (TR[target]) go(TR[target][0], { dir: step });
  }

  function hud(d) {
    const t = d.t;
    const [a, b] = TR[t.id];
    $("#dots").querySelectorAll("button").forEach((x) => {
      const id = +x.dataset.t;
      x.classList.toggle("on", id === t.id);
      x.classList.toggle("done", id < t.id);
    });
    $("#ttl").innerHTML = `<span>${badge(t)}</span>${t.icon} ${esc(t.title)}`;
    document.querySelector("[data-act=prevTopic]").disabled = t === TOPICS[0] && cur === a;
    document.querySelector("[data-act=nextTopic]").disabled = !TR[t.id + 1];
    const secs = secsOf(t.id);
    const nav = $("#secs");
    if (nav.dataset.t !== String(t.id)) {
      nav.dataset.t = t.id;
      nav.innerHTML = secs.map((x) => {
        const items = x.sec === "concepts" ? x.groups.map((g) => [S[g.start].id, `${g.icon} ${esc(g.label)}`]) : Array.from({ length: x.end - x.start + 1 }, (_, k) => [S[x.start + k].id, `${x.start + k - a + 1}. ${lab(S[x.start + k])}`]);
        return `<div class="sec" data-sec="${x.sec}"><button data-go="${S[x.start].id}"><span>${SEC[x.sec][0]}</span><b>${SEC[x.sec][1]}</b><em></em><i></i></button>
          <div class="menu${items.length > 9 ? " two" : ""}">${items.map(([id, l]) => `<button data-go="${id}">${l}</button>`).join("")}</div></div>`;
      }).join("");
      $("#ticks").innerHTML = Array.from({ length: b - a + 1 }, (_, k) => `<button data-go="${S[a + k].id}" data-s="${S[a + k].sec}" title="${k + 1}. ${esc(lab(S[a + k]))}"></button>`).join("");
    }
    [...nav.children].forEach((el, i) => {
      const x = secs[i];
      const on = cur >= x.start && cur <= x.end;
      el.classList.toggle("on", on);
      el.classList.toggle("done", cur > x.end);
      const g = x.groups.findIndex((y) => cur >= y.start && cur <= y.end);
      el.querySelector("em").textContent = x.sec === "concepts" ? `${on ? g + 1 : cur > x.end ? x.groups.length : 0}/${x.groups.length}` : `${on ? cur - x.start + 1 : cur > x.end ? x.end - x.start + 1 : 0}/${x.end - x.start + 1}`;
      el.querySelector("i").style.width = (on ? ((cur - x.start + 1) / (x.end - x.start + 1)) * 100 : cur > x.end ? 100 : 0) + "%";
      el.querySelectorAll(".menu button").forEach((m) => m.classList.toggle("on", IDX.get(m.dataset.go) === (x.sec === "concepts" && on ? x.groups[g].start : cur)));
    });
    [...$("#ticks").children].forEach((x, k) => {
      x.classList.toggle("on", a + k === cur);
      x.classList.toggle("done", a + k < cur);
    });
    const where = d.c ? `${SEC[d.sec][0]} Concept ${d.k + 1}/${t.slides.length} › <u>${esc(d.c.title)}</u>` : `${SEC[d.sec][0]} ${SEC[d.sec][1]} › <u>${lab(d)}</u>`;
    $("#where b").innerHTML = `${tname(t)} · Slide ${cur - a + 1} of ${b - a + 1}`;
    $("#where small").innerHTML = where;
    $("#where").title = EMBED ? "" : `Slide ${cur + 1} of ${S.length} in the whole deck`;
    $("#where i").style.width = ((cur - a + 1) / (b - a + 1)) * 100 + "%";
    cue();
  }

  function showDeck() {
    $("#home").classList.add("hidden");
    $("#deck").classList.remove("hidden");
    requestAnimationFrame(fitFrame);
  }
  function showHome() {
    if (EMBED) return;
    stopAuto();
    closeOv();
    unmount();
    let last = null;
    try { last = localStorage.getItem(KEY); } catch {}
    const ls = last && IDX.has(last) ? S[IDX.get(last)] : null;
    $("#home").innerHTML = `<section class="hero"><div class="cup">☕</div><h1>Java Quest</h1>
      <p>Think in objects. A warm-up, ${NT} topics, every idea as a picture and then as code, and one Campus Café that grows with every topic.</p>
      <div class="stats"><span><b>${NT}</b>topics</span><span><b>${IDEAS}</b>ideas</span><span><b>${S.length}</b>slides</span><span><b>${CAFE.length}</b>café steps</span><span><b>${C.totalMinutes || 120}</b>minutes</span></div>
      <div class="hero-act"><button class="start" data-go="${TOPICS[0] ? `t${TOPICS[0].id}` : "t1"}">${TOPICS[0]?.id === 0 ? "Start with the warm-up ▶" : "Start with topic 1 ▶"}</button>${ls ? `<button class="resume" data-go="${ls.id}">↻ Resume: topic ${ls.t.id} · ${esc(lab(ls))}</button>` : ""}</div></section>
      <section class="tgrid">${TOPICS.map((t) => `<button class="tcard" data-go="t${t.id}" style="--k:${acc(t.id)};--i:${t.id}"><div class="no">${pad(t.id)}</div><div class="ic">${t.icon}</div><h3>${esc(t.title)}</h3><p>${esc(t.tagline || "")}</p><div class="meta"><span>💡 ${t.slides.length} ideas</span><span>🎞️ ${count(t)} slides</span><span>⏱ ${t.minutes} min</span>${t.cafe ? `<span>🧪 step ${t.cafe.step}</span>` : ""}</div></button>`).join("")}</section>
      <p class="foot"><kbd>→</kbd> next · <kbd>←</kbd> back · <kbd>Shift</kbd>+<kbd>→</kbd> next part · <kbd>↓</kbd> next topic · <kbd>O</kbd> all slides · <kbd>F</kbd> full screen · <kbd>?</kbd> every key</p>`;
    $("#home").classList.remove("hidden");
    $("#deck").classList.add("hidden");
    history.replaceState(null, "", location.pathname + location.search);
  }

  function overview() {
    const t = S[cur].t;
    const a = TR[t.id][0];
    openOv("overview", `<div class="ov-box"><div class="ov-h"><h2>${t.icon} ${pad(t.id)} ${esc(t.title)} <small>${count(t)} slides · click any to jump</small></h2><button data-close>✕</button></div>
      ${EMBED ? "" : `<div class="ov-topics">${TOPICS.map((x) => `<button data-ovt="${x.id}" class="${x.id === t.id ? "on" : ""}" style="--k:${acc(x.id)}" title="${esc(x.title)}">${x.icon} ${x.id}</button>`).join("")}</div>`}
      ${secsOf(t.id).map((s) => `<h4 class="ov-sec">${SEC[s.sec][0]} ${SEC[s.sec][1]}</h4>${s.groups.map((x) => `<div class="ov-row"><div>${Array.from({ length: x.end - x.start + 1 }, (_, k) => x.start + k).map((i) => `<button data-go="${S[i].id}" class="${i === cur ? "on" : ""}"><em>${i - a + 1}</em>${S[i].c ? `${S[i].c.icon} ` : ""}${esc(lab(S[i]))}</button>`).join("")}</div></div>`).join("")}`).join("")}</div>`);
    ov.querySelector("button.on")?.scrollIntoView({ block: "center" });
  }
  function help() {
    const K = [["→ Space PgDn", "next step or slide"], ["← PgUp", "back"], ["Shift + → / N", "next part"], ["Shift + ← / P", "previous part"], ["↓ / ↑", "next / previous topic"], ["Home / End", "first / last slide of the deck"], ["O", "all slides of this topic"], ["A", "autoplay"], ["T", "restart the talk timer"], ["L", "laser pointer"], ["B", "blackout screen"], ["F", "full screen"], ["H", "all topics"], ["Esc", "close"]];
    openOv("help", `<div class="ov-box sm"><div class="ov-h"><h2>⌨ Keys</h2><button data-close>✕</button></div><div class="keys">${K.map(([k, v]) => `<kbd>${k}</kbd><span>${v}</span>`).join("")}</div>
      <p class="ov-tip">Hover the parts bar at the top to jump to any concept. The thin ticks under it are every slide of this topic. Click a concept chip on a cover to jump straight to it.</p></div>`);
  }
  function openOv(id, html) {
    closeOv();
    ov = $("#" + id);
    ov.innerHTML = html;
    ov.classList.remove("hidden");
  }
  function closeOv() {
    if (!ov) return;
    ov.classList.add("hidden");
    ov = null;
  }

  function toggleAuto() {
    if (auto) return stopAuto();
    auto = setInterval(next, 5500);
    $("[data-act=auto]").classList.add("on");
  }
  function stopAuto() {
    clearInterval(auto);
    auto = null;
    $("[data-act=auto]").classList.remove("on");
  }
  function toggleLaser(force) {
    const on = force ?? !document.body.classList.contains("laser");
    document.body.classList.toggle("laser", on);
    $("#laser").classList.toggle("hidden", !on);
    $("[data-act=laser]").classList.toggle("on", on);
  }
  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }
  function quiz(qi, oi) {
    const q = S[cur].t.quiz?.[qi];
    const card = curEl.querySelector(`.qc[data-q="${qi}"]`);
    if (!q || !card) return;
    const btn = card.querySelector(`[data-qo="${qi}:${oi}"]`);
    if (oi === q.answer) {
      card.classList.add("ok");
      btn.classList.add("right");
      card.querySelector(".qw").innerHTML = `✅ ${rich(q.why)}`;
      confetti(40);
    } else {
      btn.classList.remove("no");
      void btn.offsetWidth;
      btn.classList.add("no");
      card.querySelector(".qw").innerHTML = "Not quite, try another one.";
    }
  }
  function confetti(n) {
    const P = ["#7c5cff", "#22d3ee", "#ff5c8a", "#ffb020", "#22c55e", "#facc15"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      s.className = "cfx";
      s.style.left = Math.random() * 100 + "vw";
      s.style.background = P[i % P.length];
      s.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      s.style.animationDelay = Math.random() * 0.4 + "s";
      s.style.setProperty("--r", Math.random() * 900 - 450 + "deg");
      s.style.setProperty("--x", Math.random() * 240 - 120 + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 4400);
    }
  }

  const ACT = { home: showHome, prev, next, prevSec, nextSec, prevTopic: () => topicJump(-1), nextTopic: () => topicJump(1), auto: toggleAuto, overview, help, full, laser: () => toggleLaser(), timer: () => (t0 = Date.now()) };
  document.addEventListener("click", (e) => {
    const done = (f) => { document.activeElement?.blur?.(); f(); };
    const g = e.target.closest("[data-go]");
    if (g) return done(() => goId(g.dataset.go));
    const a = e.target.closest("[data-act]");
    if (a) return done(() => ACT[a.dataset.act]?.());
    const q = e.target.closest("[data-qo]");
    if (q) return done(() => quiz(...q.dataset.qo.split(":").map(Number)));
    const ot = e.target.closest("[data-ovt]");
    if (ot) return done(() => goId("t" + ot.dataset.ovt));
    if (e.target.closest("[data-close]") || e.target.classList.contains("ov")) return closeOv();
    if (e.target.closest("#brand")) return showHome();
    if (e.target.closest("#black")) return $("#black").classList.add("hidden");
  });

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const tg = e.target;
    if (tg.closest?.("input, textarea, select, [contenteditable=true]")) return;
    if ((k === " " || k === "Enter") && tg.closest?.(".slide button, .slide a")) return;
    if (ov) {
      if (["Escape", "o", "O", "?"].includes(k)) { closeOv(); e.preventDefault(); }
      return;
    }
    if (!$("#black").classList.contains("hidden")) {
      $("#black").classList.add("hidden");
      e.preventDefault();
      return;
    }
    if (!$("#home").classList.contains("hidden")) {
      if (["Enter", " ", "ArrowRight"].includes(k)) { e.preventDefault(); goId(`t${TOPICS[0].id}`); }
      return;
    }
    const run = (f) => { e.preventDefault(); f(); };
    if (k === "ArrowRight" && e.shiftKey) return run(nextSec);
    if (k === "ArrowLeft" && e.shiftKey) return run(prevSec);
    if (["ArrowRight", " ", "PageDown", "Enter"].includes(k)) return run(next);
    if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) return run(prev);
    if (k === "ArrowDown") return run(() => topicJump(1));
    if (k === "ArrowUp") return run(() => topicJump(-1));
    if (k === "Escape") return toggleLaser(false);
    const m = { n: nextSec, p: prevSec, o: overview, a: toggleAuto, t: () => (t0 = Date.now()), l: () => toggleLaser(), b: () => $("#black").classList.remove("hidden"), f: full, h: showHome, "?": help, Home: () => go(range[0]), End: () => go(range[1]) }[k.length === 1 ? k.toLowerCase() : k];
    if (m) run(m);
  });
  addEventListener("mousemove", (e) => {
    const l = $("#laser");
    l.style.left = e.clientX + "px";
    l.style.top = e.clientY + "px";
    document.body.classList.remove("idle");
    clearTimeout(window.__idle);
    window.__idle = setTimeout(() => document.body.classList.add("idle"), 4000);
  });
  let tx = null;
  addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 60 && !e.target.closest(".slot")) (dx < 0 ? next : prev)();
    tx = null;
  });
  addEventListener("resize", fitFrame);
  setInterval(() => {
    if (!t0) return;
    const s = Math.floor((Date.now() - t0) / 1000);
    $("#timer").textContent = `⏱ ${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  }, 1000);

  const sky = $("#sky");
  const cx = sky.getContext("2d");
  let P = [];
  const dpr = Math.min(2, devicePixelRatio || 1);
  function sizeSky() {
    sky.width = innerWidth * dpr;
    sky.height = innerHeight * dpr;
    P = Array.from({ length: Math.round((innerWidth * innerHeight) / 20000) }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height, vx: (Math.random() - 0.5) * 0.35 * dpr, vy: (Math.random() - 0.5) * 0.35 * dpr, r: (Math.random() * 1.6 + 0.4) * dpr }));
  }
  function drawSky() {
    cx.clearRect(0, 0, sky.width, sky.height);
    const max = 130 * dpr;
    for (const p of P) {
      p.x = (p.x + p.vx + sky.width) % sky.width;
      p.y = (p.y + p.vy + sky.height) % sky.height;
    }
    cx.strokeStyle = skyColor;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const dx = P[i].x - P[j].x;
        const dy = P[i].y - P[j].y;
        const dd = dx * dx + dy * dy;
        if (dd < max * max) {
          cx.globalAlpha = (1 - Math.sqrt(dd) / max) * 0.28;
          cx.beginPath();
          cx.moveTo(P[i].x, P[i].y);
          cx.lineTo(P[j].x, P[j].y);
          cx.stroke();
        }
      }
    cx.globalAlpha = 0.8;
    cx.fillStyle = "#cfd6ff";
    for (const p of P) {
      cx.beginPath();
      cx.arc(p.x, p.y, p.r, 0, 7);
      cx.fill();
    }
    requestAnimationFrame(drawSky);
  }
  addEventListener("resize", sizeSky);
  sizeSky();
  drawSky();

  $("#dots").innerHTML = TOPICS.map((t) => `<button data-go="t${t.id}" data-t="${t.id}" data-tip="${t.id}. ${esc(t.title)}" style="--k:${acc(t.id)}">${t.id}</button>`).join("");
  if (EMBED) document.body.classList.add("embed");

  function resolve(h) {
    if (IDX.has(h)) return IDX.get(h);
    if (h === "bits" || h === "tbits") return IDX.get("t2-c1");
    let m = h.match(/^t(\d+)-L(.+)$/);
    if (m) return IDX.get(C.lessonMap[`${m[1]}/${m[2]}`] || `t${m[1]}`);
    m = h.match(/^t(\d+)-(?:c|l|idea)(\d+)/);
    if (m && IDX.has(`t${m[1]}-c${m[2]}`)) return IDX.get(`t${m[1]}-c${m[2]}`);
    m = h.match(/^t(\d+)-(\d+)$/);
    if (m && TR[m[1]]) return Math.min(TR[m[1]][1], TR[m[1]][0] + +m[2]);
    m = h.match(/^t(\d+)-cafe/);
    if (m && IDX.has(`t${m[1]}-cafe`)) return IDX.get(`t${m[1]}-cafe`);
    m = h.match(/^t(\d+)/);
    return m ? IDX.get(`t${+m[1]}`) : undefined;
  }
  function route() {
    const i = resolve(decodeURIComponent(location.hash.slice(1)));
    if (i == null) return EMBED ? go(0, { force: true }) : showHome();
    if (EMBED) range = TR[S[i].t.id];
    if (i !== cur) go(i, { force: true, dir: 1 });
  }
  addEventListener("hashchange", route);
  fitFrame();
  route();
  document.fonts?.ready.then(() => { fitFrame(); if (curEl) post(curEl); });
  window.DECK_DEBUG = { S, go, goId, TR };
})();
