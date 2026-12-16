// Runs every Java program that has an expected output and checks the real output matches.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.env.JQ_PORTAL_ROOT ??= ROOT;
const { runJava, javaInfo } = await import(pathToFileURL(path.join(ROOT, "lib", "java.js")).href);

const args = process.argv.slice(2);
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? args[onlyIdx + 1] || "" : "";
const loadErrors = [];

async function load(rel) {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) return null;
  try {
    return (await import(pathToFileURL(f).href)).default ?? null;
  } catch (e) {
    loadErrors.push({ id: rel, error: e.message });
    return null;
  }
}

const readIf = (rel) => {
  const f = path.join(ROOT, rel);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
};

async function collect() {
  const items = [];
  const add = (id, file, code, output, extra = {}) => {
    if (typeof code !== "string" || typeof output !== "string") return;
    items.push({ id, file: file || "", code, expected: output, nondeterministic: !!extra.nondeterministic, stdin: extra.stdin || "" });
  };

  const course = await load("data/course.js");
  for (const t of course?.topics || []) if (t.code) add(`course t${t.id}`, t.code.file, t.code.src, t.code.output, t.code);
  for (const [k, m] of Object.entries(course?.miniProjects || {})) add(`course mp:${k}`, m.file, m.java, m.output, m);

  const topicDir = path.join(ROOT, "data", "topics");
  const topicFiles = fs.existsSync(topicDir) ? fs.readdirSync(topicDir).filter((f) => /^t\d+\.js$/.test(f)).sort() : [];
  for (const f of topicFiles) {
    const t = await load(`data/topics/${f}`);
    (t?.examples || []).forEach((ex, i) => {
      if (ex?.code) add(`${f.replace(".js", "")} ex${i + 1}`, ex.code.file, ex.code.src, ex.code.output, ex.code);
    });
  }

  const learnDir = path.join(ROOT, "data", "learn");
  const learnFiles = fs.existsSync(learnDir) ? fs.readdirSync(learnDir).filter((f) => /^t\d+\.js$/.test(f)).sort() : [];
  for (const f of learnFiles) {
    const ls = await load(`data/learn/${f}`);
    (Array.isArray(ls) ? ls : []).forEach((l, i) => {
      if (l?.code) add(`l${f.slice(1, 3)}-${String(i + 1).padStart(2, "0")}`, l.code.file, l.code.src, l.code.output, l.code);
    });
  }

  const steps = await load("data/cafe/steps.js");
  for (const s of Array.isArray(steps) ? steps : []) {
    const nn = String(s.step).padStart(2, "0");
    add(`cafe step${nn}`, "CampusCafe", readIf(`data/cafe/step${nn}/CampusCafe.java`), s.output, s);
  }

  const xr = await load("data/xray/xray.js");
  for (const [k, m] of Object.entries(xr || {})) {
    const nn = String(k).replace(/^t/, "").padStart(2, "0");
    const file = String(m?.file || "").replace(/\.java$/, "");
    add(`xray t${nn}`, file, file ? readIf(`data/xray/t${nn}/${file}.java`) : null, m?.output, m || {});
  }
  return items.filter((it) => !only || it.id.includes(only) || it.file.includes(only));
}

const norm = (s) => String(s ?? "").replace(/\r\n?/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n+$/, "");
const usesThreads = (src) => /\b(Thread|Runnable|Executor\w*|CompletableFuture|parallelStream)\b/.test(src);

function diff(expected, actual) {
  const e = expected.split("\n"), a = actual.split("\n");
  let i = 0;
  while (i < e.length && i < a.length && e[i] === a[i]) i++;
  const out = [`    first difference at line ${i + 1}:`];
  for (let k = i; k < Math.min(i + 3, Math.max(e.length, a.length)); k++) {
    out.push(`      expected: ${JSON.stringify(e[k] ?? "(nothing)")}`);
    out.push(`      actual:   ${JSON.stringify(a[k] ?? "(nothing)")}`);
  }
  return out.join("\n");
}

async function check(it) {
  const r = await runJava(it.code, { stdin: it.stdin, timeoutMs: 15000 });
  const res = { ...it, ms: r.ms, status: "PASS", note: "" };
  if (!r.compileOk) return { ...res, status: "FAIL", note: "compile error", detail: "    " + (r.stderr || r.error || "").split("\n").slice(0, 4).join("\n    ") };
  if (r.timedOut) return { ...res, status: "FAIL", note: "timed out" };
  if (r.exitCode !== 0) return { ...res, status: "FAIL", note: `exit code ${r.exitCode}`, detail: "    " + (r.stderr || "").split("\n").slice(0, 3).join("\n    ") };
  if (it.nondeterministic) return { ...res, note: "nondeterministic: exit 0 only" };
  let exp = norm(it.expected);
  const act = norm(r.stdout);
  if (exp === act) return res;
  const notes = [];
  const actLines = new Set(act.split("\n"));
  const kept = exp.split("\n").filter((l) => !(/^\(.*\)$/.test(l.trim()) && !actLines.has(l)));
  if (kept.join("\n") !== exp) {
    exp = kept.join("\n");
    notes.push("ignored (commentary) line");
  }
  if (exp === act) return { ...res, note: notes.join("; ") };
  if (usesThreads(it.code) && exp.split("\n").sort().join("\n") === act.split("\n").sort().join("\n")) {
    return { ...res, note: [...notes, "same lines, thread order differs"].join("; ") };
  }
  return { ...res, status: "FAIL", note: "output differs", detail: diff(exp, act) };
}

async function main() {
  if (!javaInfo().ok) {
    console.error("Java is not installed; cannot verify programs.");
    process.exit(1);
  }
  const items = await collect();
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const it = items[next++];
      results.push(await check(it));
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const order = new Map(items.map((it, i) => [it.id, i]));
  results.sort((a, b) => order.get(a.id) - order.get(b.id));

  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${pad("status", 8)}${pad("program", 18)}${pad("file", 22)}${pad("ms", 7)}note`);
  for (const r of results) {
    console.log(`${pad(r.status, 8)}${pad(r.id, 18)}${pad(r.file, 22)}${pad(r.ms ?? "", 7)}${r.note}`);
    if (r.status === "FAIL" && r.detail) console.log(r.detail);
  }
  for (const e of loadErrors) console.log(`${pad("FAIL", 8)}${pad(e.id, 40)}could not load: ${e.error}`);
  const failed = results.filter((r) => r.status === "FAIL").length + loadErrors.length;
  console.log(`\n${results.length} programs checked${only ? ` (filter "${only}")` : ""}: ${results.length - failed + loadErrors.length} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

await main();
