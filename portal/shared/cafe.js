import { esc } from "./java.js";

export const CAFE_MENU = [
  { code: "D1", name: "Masala Dosa", type: "FOOD", price: 60, stock: 5, icon: "🥞" },
  { code: "P1", name: "Paneer Roll", type: "FOOD", price: 80, stock: 3, icon: "🌯" },
  { code: "S1", name: "Veg Sandwich", type: "FOOD", price: 50, stock: 4, icon: "🥪" },
  { code: "C1", name: "Filter Coffee", type: "BEVERAGE", price: 25, stock: 10, icon: "☕" },
  { code: "M1", name: "Mango Shake", type: "BEVERAGE", price: 70, stock: 2, icon: "🥭" },
];
const SIZE = { S: 0, M: 10, L: 20 };
const PAY = { U: { cls: "UpiPayment", icon: "📱", fee: "no fee" }, K: { cls: "CardPayment", icon: "💳", fee: "+Rs.5" }, C: { cls: "CashPayment", icon: "💵", fee: "rounded" } };
const STATUS = ["PLACED", "PREPARING", "READY", "SERVED"];
const PRINTS = [
  { java: 'System.out.println("Welcome to " + cafe + "!");', out: (S) => `Welcome to ${S.cafe}!`, note: "+ glues text and the cafe variable together" },
  { java: 'System.out.println("Open daily: " + hours);', out: (S) => `Open daily: ${S.hours}`, note: "println prints, then moves to a new line" },
  { java: 'System.out.println("Special: Rs." + 60);', out: () => "Special: Rs.60", note: "a number joined to text becomes text" },
  { java: 'System.out.println("Combo: Rs." + 60 + 25);', out: () => "Combo: Rs.6025", note: "left to right: text + 60 is text, then + 25 adds more text. Oops!" },
  { java: 'System.out.println("Combo: Rs." + (60 + 25));', out: () => "Combo: Rs.85", note: "brackets add the numbers first: 60 + 25 = 85" },
];
const ARRAYS = [["String[] codes", (m) => `"${m.code}"`], ["String[] names", (m) => `"${m.name}"`], ["char[] kinds", (m) => (m.type === "BEVERAGE" ? "'B'" : "'F'")], ["double[] prices", (m) => m.price.toFixed(1)], ["int[] stock", (m) => String(m.stock)]];
const r2 = (x) => Math.round(x * 100) / 100;
const rs = (x) => "Rs." + r2(x).toFixed(2);

export function cafeBill(lines, menu = CAFE_MENU) {
  const unit = (l) => { const m = menu.find((x) => x.code === l.code); return m.price + (m.type === "BEVERAGE" ? SIZE[l.size || "S"] : 0); };
  const subtotal = lines.reduce((a, l) => a + unit(l) * l.qty, 0);
  const discount = subtotal >= 200 ? subtotal * 0.1 : 0;
  const gst = (subtotal - discount) * 0.05;
  const total = subtotal - discount + gst;
  return { subtotal, discount, gst, total, freebie: total >= 250 ? "Free cookie" : "No cookie (spend Rs.250)", unit };
}

export function payAmount(mode, total) { return mode === "K" ? total + 5 : mode === "C" ? Math.round(total) : total; }

export function mountCafe(root, opts = {}) {
  const step = Math.max(1, Math.min(11, opts.step || 11));
  const S = {
    menu: CAFE_MENU.map((m) => ({ ...m })), lines: [], customer: "Aarav", token: 101, orders: [], pay: "U", size: "S",
    log: [], toast: null, cafe: "Campus Cafe", hours: "8 AM to 8 PM", out: [], pick: null, status: 0, kitchen: null, tray: [], trayType: "MenuItem", sel: null,
  };
  const log = (java, note) => { S.log.unshift({ java, note, t: Date.now() }); S.log = S.log.slice(0, 8); };
  const has = (n) => step >= n;
  const start = [['String cafe = "Campus Cafe";', "a String variable holds text"], ['String[] names = {"Masala Dosa", ...};', "one array holds all 5 names"], ["int[] qty = new int[5];", "array of 5 slots, all 0"]];
  if (step >= 4) log(`Order order = new Order("${S.customer}");`, "a new object on the heap");
  else log(...start[step - 1]);
  const print = (line) => { S.out.push(line); S.out = S.out.slice(-9); };
  function pick(i) {
    const m = S.menu[i];
    S.pick = i;
    print(`${m.code}  ${m.name.padEnd(14)} ${m.type === "BEVERAGE" ? "B" : "F"}  Rs.${m.price.toFixed(2).padStart(6)}  stock ${String(m.stock).padStart(2)}`);
    log(`names[${i}] -> "${m.name}", prices[${i}] -> ${m.price.toFixed(1)}`, `index ${i} picks the same dish from every array`);
  }

  function add(code) {
    const m = S.menu.find((x) => x.code === code);
    const size = has(6) && m.type === "BEVERAGE" ? S.size : "S";
    if (has(8) && m.stock < 1) {
      S.toast = { kind: "err", text: `OutOfStockException: ${m.name} has only ${m.stock} left`, java: `throw new OutOfStockException("${m.name}");` };
      log(`order.addItem(menu[${S.menu.indexOf(m)}]);`, "💥 throws, caught by catch block");
      return;
    }
    if (m.stock > 0 || !has(8)) m.stock = Math.max(0, m.stock - 1);
    const last = S.lines[S.lines.length - 1];
    if (has(5) && last && last.code === code && last.size === size) last.qty++;
    else S.lines.push({ code, qty: 1, size });
    const idx = S.menu.indexOf(m);
    log(has(5) ? `order.addItem(menu[${idx}]);` : has(4) ? `order.addItem(menu[${idx}], 1);` : `qty[${idx}]++;`, has(5) ? "overloaded addItem(item) calls addItem(item, 1)" : has(4) ? "method on the object" : "array slot +1");
    S.toast = null;
  }
  function undo() {
    const l = S.lines[S.lines.length - 1];
    if (!l) return;
    const m = S.menu.find((x) => x.code === l.code);
    m.stock++;
    if (--l.qty === 0) S.lines.pop();
    log("order.undo();", "pop from the top of the stack (LIFO)");
  }
  function checkout() {
    if (!S.lines.length) return;
    const b = cafeBill(S.lines);
    const ord = { token: has(5) ? S.token : null, customer: S.customer, lines: S.lines.map((l) => ({ ...l })), bill: b, pay: S.pay, status: 0 };
    S.orders.unshift(ord);
    log(has(7) ? `Payment p = Payment.of('${S.pay}'); // ${PAY[S.pay].cls}` : `Bill bill = order.checkout();`, has(7) ? `p.pay(${r2(b.total)}) = ${r2(payAmount(S.pay, b.total))}` : `total = ${r2(b.total)}`);
    if (has(5)) S.token++;
    S.lines = [];
    S.customer = ["Diya", "Kabir", "Meera", "Rohan", "Aarav"][S.orders.length % 5];
    S.status = 0;
    if (has(9)) cook(ord);
  }
  function cook(ord) {
    const jobs = ord.lines.map((l, i) => ({ name: `chef-${i + 1}`, item: S.menu.find((m) => m.code === l.code).name, ms: 900 + ((l.qty * 700 + i * 450) % 1600), p: 0 }));
    S.kitchen = { jobs, done: false, token: ord.token };
    log(`Thread t = new Thread(new Chef(...)); t.start(); ... t.join();`, `${jobs.length} chefs cook in parallel`);
    const t0 = performance.now();
    const tick = () => {
      if (!root.isConnected || S.kitchen?.jobs !== jobs) return;
      const el = performance.now() - t0;
      jobs.forEach((j) => (j.p = Math.min(1, el / j.ms)));
      if (jobs.every((j) => j.p >= 1)) { S.kitchen.done = true; log("// all join() calls returned", "main thread continues: order READY"); if (has(10)) S.orders[0].status = 2; render(); return; }
      render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const sec = (n, title, html, cls = "") => (has(n) ? `<section class="cf-sec ${cls}" style="--d:${n}"><h4><i>${n}</i>${title}</h4>${html}</section>` : "");

  function signText() {
    if (S.cafe === "Campus Cafe") return "<span>Campus</span> <b>Café</b>";
    const [a, ...b] = S.cafe.trim().split(/\s+/);
    return `<span>${esc(a || "")}</span> <b>${esc(b.join(" "))}</b>`;
  }
  function render() {
    const b = cafeBill(S.lines);
    const sign = `<div class="cf-neon">${signText()} <em>open</em></div>`;
    const board = `<div class="cf-board">${S.menu.map((m, i) => {
      const extra = has(6) && m.type === "BEVERAGE" ? SIZE[S.size] : 0;
      const out = m.stock < 1;
      return `<button class="cf-item ${out ? "out" : ""} ${m.type === "BEVERAGE" ? "bev" : "food"}" data-add="${m.code}" ${has(2) ? "" : "disabled"}>
        <span class="ix">menu[${i}]</span><span class="ic">${m.icon}</span><b>${esc(m.name)}</b>
        <span class="pr">Rs.${m.price + extra}</span>${has(6) ? `<span class="ty">${m.type === "BEVERAGE" ? "Beverage" : "Food"}</span>` : ""}
        <span class="sk">stock ${m.stock}</span></button>`;
    }).join("")}</div>`;
    const sizes = has(6) ? `<div class="cf-sizes">Drink size: ${Object.keys(SIZE).map((k) => `<button data-size="${k}" class="${S.size === k ? "on" : ""}">${k} +${SIZE[k]}</button>`).join("")}</div>` : "";
    const cart = `<div class="cf-cart">
      <div class="cf-who">${has(4) ? `<span class="ref">order</span><span class="arrow">→</span>` : ""}<div class="obj">${has(4) ? `<small>Order@${(0x1b6d3586 + S.orders.length * 977).toString(16)}</small>` : ""}${has(5) ? `<b class="tok">#${S.token}</b>` : ""}<b>${esc(S.customer)}</b></div></div>
      <div class="cf-stack">${S.lines.length ? S.lines.map((l, i) => { const m = S.menu.find((x) => x.code === l.code); return `<div class="ln ${i === S.lines.length - 1 && has(5) ? "top" : ""}"><span>${m.icon} ${l.qty} x ${esc(m.name)}${has(6) && m.type === "BEVERAGE" ? ` (${l.size})` : ""}</span><b>${rs(b.unit(l) * l.qty)}</b></div>`; }).reverse().join("") : `<div class="empty">tap the menu to add items</div>`}</div>
      ${has(5) ? `<button class="cf-btn ghost" data-undo>↶ undo (stack pop)</button>` : ""}
      <div class="cf-bill"><div><span>Subtotal</span><b>${rs(b.subtotal)}</b></div><div class="${b.discount ? "hit" : ""}"><span>Discount 10% ${b.subtotal >= 200 ? "✓" : "(at Rs.200)"}</span><b>-${rs(b.discount)}</b></div><div><span>GST 5%</span><b>${rs(b.gst)}</b></div><div class="tot"><span>TOTAL</span><b>${rs(b.total)}</b></div>
      <div class="cf-tern"><code>total &gt;= 250 ? "Free cookie" : ...</code><span class="${b.total >= 250 ? "yes" : "no"}">${b.total >= 250 ? "🍪 Free cookie" : "no cookie yet"}</span></div></div>
      <div class="cf-pay">${Object.entries(PAY).map(([k, p]) => `<button data-pay="${k}" class="${S.pay === k ? "on" : ""}"><span>${p.icon}</span>${has(7) ? `<small>${p.cls}</small>` : `<small>case '${k}'</small>`}<b>${rs(payAmount(k, b.total))}</b><em>${p.fee}</em></button>`).join("")}</div>
      <button class="cf-btn" data-checkout ${S.lines.length ? "" : "disabled"}>${has(4) ? "order.checkout()" : "Print bill"} →</button></div>`;
    const kitchen = S.kitchen ? `<div class="cf-kitchen"><div class="main"><b>main</b> ${S.kitchen.done ? "✓ joined, continues" : "⏸ waiting in join()"}</div>${S.kitchen.jobs.map((j) => `<div class="lane"><span>${j.name}</span><div class="bar"><i style="width:${j.p * 100}%"></i></div><small>${esc(j.item)} ${j.p >= 1 ? "✓" : "🔥"}</small></div>`).join("")}</div>` : `<div class="empty">checkout an order to start the chefs</div>`;
    const welcome = `<div class="cf-vars">${["cafe", "hours"].map((k) => `<label><code>String ${k} = "</code><input data-var="${k}" value="${esc(S[k])}" maxlength="22" spellcheck="false"><code>";</code></label>`).join("")}</div>
      <div class="cf-prints">${PRINTS.map((p, i) => `<button data-print="${i}"><span>▶</span><code>${esc(p.java)}</code></button>`).join("")}</div>`;
    const arrays = `<div class="cf-arr"><table><tr><th></th>${S.menu.map((m, i) => `<th class="${S.pick === i ? "on" : ""}">[${i}]</th>`).join("")}</tr>
      ${ARRAYS.map(([n, f]) => `<tr><td>${n}</td>${S.menu.map((m, i) => `<td class="${S.pick === i ? "on" : ""}">${esc(f(m))}</td>`).join("")}</tr>`).join("")}</table></div>
      <div class="cf-prints row"><button data-a2="loop"><span>▶</span><code>for (...) totalStock += stock[i];</code></button><button data-a2="div"><span>▶</span><code>totalStock / names.length</code></button><button data-a2="cast"><span>▶</span><code>(int) (prices[3] * 0.9)</code></button></div>`;
    const consoleBox = `<div class="cf-console"><div class="xh">Console · what the program prints <button data-clear>clear</button></div><pre>${S.out.length ? esc(S.out.join("\n")) : `<span>${step === 1 ? "press a ▶ println button" : "tap a dish or press a ▶ button"}</span>`}</pre></div>`;
    const cur = S.orders[0];
    const tracker = cur ? `<div class="cf-status">${STATUS.map((s, i) => `<div class="st ${i <= cur.status ? "on" : ""}"><i>${i}</i><b>${s}</b><small>ordinal()</small></div>`).join('<span class="ar">→</span>')}<button class="cf-btn ghost" data-next>status = values()[ordinal + 1]</button></div>` : `<div class="empty">no order yet</div>`;
    const tray = `<div class="cf-tray"><div class="seg">${["MenuItem", "Food", "Beverage"].map((t) => `<button data-tt="${t}" class="${S.trayType === t ? "on" : ""}">Tray&lt;${t}&gt;</button>`).join("")}</div>
      <div class="slots">${S.tray.map((x) => `<span>${x.icon} ${esc(x.name)}</span>`).join("") || `<span class="empty">empty tray</span>`}</div>
      <div class="cf-tadd">${S.menu.map((m) => `<button data-tray="${m.code}">${m.icon}</button>`).join("")}</div></div>`;
    const orders = S.orders.length ? `<div class="cf-orders">${S.orders.slice(0, 4).map((o) => `<div class="oc"><b>${o.token ? "#" + o.token : "bill"}</b><span>${esc(o.customer)}</span><small>${rs(payAmount(o.pay, o.bill.total))} ${PAY[o.pay].icon}</small>${has(10) ? `<em>${STATUS[o.status]}</em>` : ""}</div>`).join("")}</div>` : "";
    root.innerHTML = `<div class="cf s${step}">
      ${S.toast ? `<div class="cf-toast ${S.toast.kind}"><b>${esc(S.toast.text)}</b><code>${esc(S.toast.java)}</code><button data-close>ok</button></div>` : ""}
      <div class="cf-grid"><div class="cf-l">${sec(1, "Sign", sign, "sign")}${step === 1 ? `<section class="cf-sec"><h4><i>✎</i>Variables and println</h4>${welcome}</section>` : ""}${sec(2, step === 2 ? "Menu arrays · tap a dish" : "Menu array", board + sizes + (step === 2 ? arrays : ""))}${sec(9, "Kitchen threads", kitchen)}${sec(10, "OrderStatus enum", tracker)}${sec(11, "Generic Tray&lt;T&gt;", tray)}</div>
      <div class="cf-r">${step <= 2 ? consoleBox : ""}${sec(3, has(4) ? "Order object" : "Bill", cart)}${orders}
      <div class="cf-log"><div class="xh">Same thing in Java</div>${S.log.map((l, i) => `<div class="lg ${i === 0 ? "new" : ""}"><code>${esc(l.java)}</code><small>${esc(l.note)}</small></div>`).join("")}</div></div></div></div>`;
  }

  root.addEventListener("input", (e) => {
    const k = e.target.dataset?.var;
    if (!k) return;
    S[k] = e.target.value;
    if (k === "cafe") { const n = root.querySelector(".cf-neon"); if (n) n.innerHTML = `${signText()} <em>open</em>`; }
  });
  root.addEventListener("change", (e) => {
    const k = e.target.dataset?.var;
    if (!k) return;
    log(`String ${k} = "${S[k]}";`, "the variable now points to new text");
    render();
  });
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.add) step === 2 ? pick(S.menu.findIndex((m) => m.code === d.add)) : add(d.add);
    else if (d.print) { const p = PRINTS[d.print]; print(p.out(S)); log(p.java, p.note); }
    else if ("clear" in d) S.out = [];
    else if (d.a2) {
      const tot = S.menu.reduce((a, m) => a + m.stock, 0);
      if (d.a2 === "loop") { print(`Plates in stock: ${tot}`); log(`totalStock = ${S.menu.map((m) => m.stock).join(" + ")}`, `the loop ran ${S.menu.length} times, once per slot`); }
      else if (d.a2 === "div") { print(`Per item (int): ${Math.floor(tot / 5)}, exact: ${tot / 5}`); log(`${tot} / 5 = ${Math.floor(tot / 5)}   (double) ${tot} / 5 = ${tot / 5}`, "int / int throws away the fraction"); }
      else { const c = S.menu[3].price * 0.9; print(`Student coffee: Rs.${c} -> coin box takes Rs.${Math.floor(c)}`); log(`(int) ${c} = ${Math.floor(c)}`, "a cast chops off everything after the point"); }
    }
    else if ("undo" in d) undo();
    else if ("checkout" in d) checkout();
    else if (d.pay) { S.pay = d.pay; log(has(7) ? `Payment p = Payment.of('${d.pay}');` : `switch (mode) { case '${d.pay}' -> ... }`, has(7) ? `real object is ${PAY[d.pay].cls}` : "switch picks one case"); }
    else if (d.size) { S.size = d.size; log(`new Beverage(..., '${d.size}')`, `price() override adds ${SIZE[d.size]}`); }
    else if ("close" in d) S.toast = null;
    else if ("next" in d && S.orders[0]) { const o = S.orders[0]; o.status = Math.min(3, o.status + 1); log(`order.setStatus(OrderStatus.${STATUS[o.status]});`, `ordinal ${o.status}`); }
    else if (d.tt) { S.trayType = d.tt; S.tray = []; log(`Tray<${d.tt}> tray = new Tray<>();`, "T is fixed at compile time"); }
    else if (d.tray) {
      const m = S.menu.find((x) => x.code === d.tray);
      const kind = m.type === "BEVERAGE" ? "Beverage" : "Food";
      if (S.trayType !== "MenuItem" && S.trayType !== kind) {
        S.toast = { kind: "warn", text: `Compile error: incompatible types: ${kind} cannot be converted to ${S.trayType}`, java: `tray.add(${m.code === "C1" || m.code === "M1" ? "coffee" : "dosa"}); // caught by javac, never runs` };
      } else { if (S.tray.length < 4) S.tray.push(m); log(`tray.add(menu[${S.menu.indexOf(m)}]);`, `fits Tray<${S.trayType}>`); }
    } else return;
    render();
  });
  render();
  return { destroy() { S.kitchen = null; root.innerHTML = ""; } };
}
