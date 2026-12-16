// Generates X-ray traces: public/xray/tNN.json, and public/xray/cafe-stepNN.json.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.env.JQ_PORTAL_ROOT ??= ROOT;
const { xray, javaInfo } = await import(pathToFileURL(path.join(ROOT, "lib", "java.js")).href);

const XRAY_DIR = path.join(ROOT, "data", "xray");
const CAFE_DIR = path.join(ROOT, "data", "cafe");
const OUT_DIR = path.join(ROOT, "public", "xray");

const listDirs = (dir, re) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => re.test(d) && fs.statSync(path.join(dir, d)).isDirectory()).sort() : []);

async function loadMeta() {
  const f = path.join(XRAY_DIR, "xray.js");
  if (!fs.existsSync(f)) return {};
  try {
    return (await import(pathToFileURL(f).href + "?t=" + Date.now())).default || {};
  } catch (e) {
    console.warn(`warning: could not load data/xray/xray.js (${e.message})`);
    return {};
  }
}

function pickJava(dir, wanted) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".java")).sort();
  if (!files.length) return null;
  if (wanted) {
    const w = wanted.endsWith(".java") ? wanted : `${wanted}.java`;
    if (files.includes(w)) return w;
  }
  if (files.length === 1) return files[0];
  return files.find((f) => /static\s+void\s+main\s*\(/.test(fs.readFileSync(path.join(dir, f), "utf8"))) || files[0];
}

async function main() {
  if (!javaInfo().ok) {
    console.error("Java is not installed; cannot generate X-ray traces.");
    process.exit(1);
  }
  const meta = await loadMeta();
  const jobs = [];
  for (const d of listDirs(XRAY_DIR, /^t\d{2}$/)) {
    const n = Number(d.slice(1));
    const m = meta[n] || meta[d] || meta[String(n)] || {};
    const file = pickJava(path.join(XRAY_DIR, d), m.file);
    if (file) jobs.push({ key: d, src: path.join(XRAY_DIR, d, file), maxSteps: 160 });
  }
  for (const d of listDirs(CAFE_DIR, /^step\d{2}$/)) {
    const src = path.join(CAFE_DIR, d, "CampusCafe.java");
    if (fs.existsSync(src)) jobs.push({ key: `cafe-${d}`, src, maxSteps: 400 });
  }
  if (!jobs.length) console.log("No X-ray sources found yet (data/xray/tNN/*.java, data/cafe/stepNN/CampusCafe.java).");
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const t0 = Date.now();
      const code = fs.readFileSync(job.src, "utf8");
      const trace = await xray(code, { key: job.key, maxSteps: job.maxSteps });
      fs.writeFileSync(path.join(OUT_DIR, `${job.key}.json`), JSON.stringify(trace));
      results.push({ job, trace, ms: Date.now() - t0 });
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  results.sort((a, b) => a.job.key.localeCompare(b.job.key));

  const pad = (s, n) => String(s).padEnd(n);
  console.log(`\n${pad("key", 14)}${pad("steps", 7)}${pad("truncated", 11)}${pad("ok", 7)}${pad("ms", 7)}note`);
  let bad = 0;
  for (const { job, trace, ms } of results) {
    if (!trace.ok) bad++;
    const note = trace.error ? String(trace.error).split("\n")[0].slice(0, 70) : "";
    console.log(`${pad(job.key, 14)}${pad(trace.steps.length, 7)}${pad(trace.truncated, 11)}${pad(trace.ok, 7)}${pad(ms, 7)}${note}`);
  }
  console.log(`\n${results.length} traces written to public/xray/${bad ? `, ${bad} not ok` : ""}`);
}

await main();
