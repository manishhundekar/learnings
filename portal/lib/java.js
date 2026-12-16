// Server-only Java engine: compile and run snippets, read bytecode, and record X-ray traces.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MAX_CODE = 30000;
const OUT_CAP = 64 * 1024;
const MAX_PROCS = 3;
const JAVA_MISSING = "Java is not installed on the server";

function portalRoot() {
  if (process.env.JQ_PORTAL_ROOT) return process.env.JQ_PORTAL_ROOT;
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, "tools", "xray", "XRay.java"))) return cwd;
  try {
    return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  } catch {
    return cwd;
  }
}

// Shared across route bundles so the process cap is global to the server.
const G = (globalThis.__jqJava ??= { active: 0, waiters: [], info: null, toolsReady: null });

function acquire() {
  if (G.active < MAX_PROCS) {
    G.active++;
    return Promise.resolve();
  }
  return new Promise((resolve) => G.waiters.push(resolve));
}

function release() {
  const next = G.waiters.shift();
  if (next) next();
  else G.active--;
}

async function limited(fn) {
  await acquire();
  try {
    return await fn();
  } finally {
    release();
  }
}

// Spawns a process with capped output and a hard timeout; never rejects.
function exec(cmd, args, { cwd, input = "", timeoutMs = 10000, cap = OUT_CAP } = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    let out = [], err = [], outLen = 0, errLen = 0, outCut = false, errCut = false, timedOut = false;
    let child;
    try {
      child = spawn(cmd, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    } catch (e) {
      resolve({ code: -1, stdout: "", stderr: String(e.message || e), timedOut: false, ms: 0, spawnError: true });
      return;
    }
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    child.stdout.on("data", (b) => {
      if (outLen >= cap) return void (outCut = true);
      const part = b.subarray(0, cap - outLen);
      if (part.length < b.length) outCut = true;
      out.push(part);
      outLen += part.length;
    });
    child.stderr.on("data", (b) => {
      if (errLen >= cap) return void (errCut = true);
      const part = b.subarray(0, cap - errLen);
      if (part.length < b.length) errCut = true;
      err.push(part);
      errLen += part.length;
    });
    child.stdin.on("error", () => {});
    child.on("error", (e) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout: "", stderr: String(e.message || e), timedOut: false, ms: Date.now() - start, spawnError: true });
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      let stdout = Buffer.concat(out).toString("utf8");
      let stderr = Buffer.concat(err).toString("utf8");
      if (outCut) stdout += "\n... (output truncated at 64 KB)";
      if (errCut) stderr += "\n... (error output truncated at 64 KB)";
      resolve({ code: code ?? (signal ? 137 : -1), signal, stdout, stderr, timedOut, ms: Date.now() - start });
    });
    if (input) child.stdin.write(input);
    child.stdin.end();
  });
}

export function javaInfo() {
  if (G.info) return G.info;
  try {
    const j = spawnSync("java", ["-version"], { encoding: "utf8", timeout: 15000 });
    const c = spawnSync("javac", ["-version"], { encoding: "utf8", timeout: 15000 });
    if (j.error || j.status !== 0 || c.error || c.status !== 0) {
      G.info = { ok: false, version: null };
    } else {
      const m = /version "([^"]+)"/.exec(j.stderr || "") || /(\d+[\d.]*)/.exec(j.stderr || "");
      G.info = { ok: true, version: m ? m[1] : (j.stderr || "").split("\n")[0].trim() };
    }
  } catch {
    G.info = { ok: false, version: null };
  }
  return G.info;
}

// Replaces comments, strings and char literals with spaces so braces and keywords can be scanned safely.
function blankNoise(src) {
  const s = src.split("");
  let i = 0;
  const blank = (a, b) => {
    for (let k = a; k < b && k < s.length; k++) if (s[k] !== "\n") s[k] = " ";
  };
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") {
      const e = src.indexOf("\n", i);
      const end = e < 0 ? src.length : e;
      blank(i, end);
      i = end;
    } else if (c === "/" && n === "*") {
      const e = src.indexOf("*/", i + 2);
      const end = e < 0 ? src.length : e + 2;
      blank(i, end);
      i = end;
    } else if (c === '"' && src.startsWith('"""', i)) {
      const e = src.indexOf('"""', i + 3);
      const end = e < 0 ? src.length : e + 3;
      blank(i + 1, end - 1);
      i = end;
    } else if (c === '"' || c === "'") {
      let k = i + 1;
      while (k < src.length && src[k] !== c && src[k] !== "\n") k += src[k] === "\\" ? 2 : 1;
      blank(i + 1, k);
      i = k + 1;
    } else i++;
  }
  return s.join("");
}

// Finds package, public top-level type and the class that declares static void main.
export function analyzeSource(code) {
  const clean = blankNoise(code);
  const pkg = (/^\s*package\s+([\w.]+)\s*;/m.exec(clean) || [])[1] || "";
  const re = /(?<![.\w$])(class|interface|enum|record)\s+([A-Za-z_$][\w$]*)|[{};]|\bstatic\s+(?:final\s+)?void\s+main\s*\(/g;
  const stack = [];
  let depth = 0, pending = null, publicTop = null, firstTop = null, mainPath = null, lastBoundary = 0, m;
  while ((m = re.exec(clean))) {
    const tok = m[0];
    if (m[1]) {
      if (depth === stack.length) {
        pending = m[2];
        if (stack.length === 0) {
          firstTop ??= m[2];
          if (/\bpublic\b/.test(clean.slice(lastBoundary, m.index))) publicTop ??= m[2];
        }
      }
    } else if (tok === "{") {
      if (pending) stack.push({ name: pending, depth });
      pending = null;
      depth++;
      lastBoundary = m.index + 1;
    } else if (tok === "}") {
      depth--;
      if (stack.length && stack[stack.length - 1].depth === depth) stack.pop();
      lastBoundary = m.index + 1;
    } else if (tok === ";") {
      lastBoundary = m.index + 1;
    } else if (!mainPath && stack.length && depth === stack.length) {
      mainPath = stack.map((t) => t.name).join("$");
    }
  }
  const top = publicTop || (mainPath ? mainPath.split("$")[0] : firstTop) || "Main";
  const main = mainPath ? (pkg ? `${pkg}.${mainPath}` : mainPath) : null;
  return { pkg, fileName: `${top}.java`, mainClass: main, topClass: top };
}

function cleanPaths(text, dir) {
  let t = text || "";
  const dirs = [dir];
  try {
    dirs.push(fs.realpathSync(dir));
  } catch {}
  for (const d of dirs) t = t.split(d + path.sep).join("").split(d).join("");
  return t;
}

function rmDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {}
}

const JAVAC_FLAGS = ["-J-XX:+UseSerialGC", "-J-XX:TieredStopAtLevel=1", "-J-Xshare:auto"];

// Writes code into a fresh temp dir and compiles it with debug info.
async function compile(code) {
  const info = analyzeSource(code);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jq-"));
  const out = path.join(dir, "out");
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(dir, info.fileName), code, "utf8");
  const r = await limited(() =>
    exec("javac", [...JAVAC_FLAGS, "-g", "-encoding", "UTF-8", "-d", "out", info.fileName], { cwd: dir, timeoutMs: 30000 })
  );
  const stderr = cleanPaths(r.stderr + (r.timedOut ? "\nCompiler timed out" : ""), dir).trim();
  return { ...info, dir, out, compileOk: r.code === 0 && !r.timedOut, stderr, ms: r.ms };
}

function precheck(code) {
  if (typeof code !== "string" || !code.trim()) return { ok: false, error: "No code to run" };
  if (code.length > MAX_CODE) return { ok: false, error: `Code is too long (max ${MAX_CODE} characters)` };
  if (!javaInfo().ok) return { ok: false, error: JAVA_MISSING };
  return null;
}

const NO_MAIN = "No main method found. Add: public static void main(String[] args) { ... }";

export async function runJava(code, { stdin = "", timeoutMs = 8000 } = {}) {
  const bad = precheck(code);
  if (bad) return { ...bad, compileOk: false, stdout: "", stderr: bad.error, exitCode: null, ms: 0, timedOut: false, mainClass: null };
  const c = await compile(code);
  try {
    if (!c.compileOk) {
      return { ok: false, compileOk: false, stdout: "", stderr: c.stderr, exitCode: null, ms: 0, compileMs: c.ms, timedOut: false, mainClass: c.mainClass };
    }
    if (!c.mainClass) {
      return { ok: false, compileOk: true, stdout: "", stderr: NO_MAIN, exitCode: null, ms: 0, compileMs: c.ms, timedOut: false, mainClass: null };
    }
    const args = ["-cp", "out", "-Xss16m", "-XX:+UseSerialGC", "-Xmx128m", "-Xshare:auto", "-XX:TieredStopAtLevel=1",
      "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8", c.mainClass];
    const r = await limited(() => exec("java", args, { cwd: c.dir, input: String(stdin || ""), timeoutMs }));
    return {
      ok: r.code === 0 && !r.timedOut,
      compileOk: true,
      stdout: r.stdout,
      stderr: cleanPaths(r.stderr, c.dir) + (r.timedOut ? `${r.stderr ? "\n" : ""}Stopped: the program ran longer than ${timeoutMs} ms` : ""),
      exitCode: r.timedOut ? null : r.code,
      ms: r.ms,
      compileMs: c.ms,
      timedOut: r.timedOut,
      mainClass: c.mainClass,
    };
  } finally {
    rmDir(c.dir);
  }
}

function listClassFiles(dir, base = dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listClassFiles(p, base, acc);
    else if (e.name.endsWith(".class")) acc.push({ file: p, name: path.relative(base, p).slice(0, -6).split(path.sep).join(".") });
  }
  return acc.sort((a, b) => a.name.localeCompare(b.name));
}

const MODIFIERS = new Set(["public", "private", "protected", "static", "final", "synchronized", "native", "abstract", "strictfp", "default"]);

// Parses `javap -c -p -l -v` output for one class into method records.
function parseJavap(text, className) {
  const methods = [];
  const lines = text.split("\n");
  const simple = className.split(".").pop();
  let i = lines.findIndex((l) => l.trim() === "{");
  if (i < 0) return methods;
  let cur = null, mode = null, sw = null, lineTable = [];
  const finish = () => {
    if (!cur) return;
    if (cur.desc && cur.desc.startsWith("(")) {
      lineTable.sort((a, b) => a[1] - b[1]);
      for (const ins of cur.code) {
        let ln = null;
        for (const [l, pc] of lineTable) if (pc <= ins.pc) ln = l;
        ins.line = ln;
      }
      methods.push(cur);
    }
    cur = null;
    lineTable = [];
    mode = null;
  };
  for (i = i + 1; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\}\s*$/.test(raw)) break;
    if (/^  \S/.test(raw)) {
      finish();
      const head = raw.trim().replace(/;$/, "");
      let name;
      if (head === "static {}" || head.startsWith("static {")) name = "<clinit>";
      else {
        const words = head.split("(")[0].trim().split(/\s+/);
        const before = words.pop() || "";
        const onlyMods = words.every((w) => MODIFIERS.has(w));
        name = onlyMods && (before === className || before === simple) ? "<init>" : before;
      }
      cur = { name, desc: "", sig: head, maxStack: 0, maxLocals: 0, code: [] };
      continue;
    }
    if (!cur) continue;
    const t = raw.trim();
    let mm;
    if ((mm = /^descriptor: (.*)$/.exec(t)) && !mode) cur.desc = mm[1];
    else if ((mm = /^stack=(\d+), locals=(\d+)/.exec(t))) {
      cur.maxStack = +mm[1];
      cur.maxLocals = +mm[2];
      mode = "code";
    } else if (t === "LineNumberTable:") mode = "lines";
    else if (mode === "lines" && (mm = /^line (\d+): (\d+)$/.exec(t))) lineTable.push([+mm[1], +mm[2]]);
    else if (mode === "code" && sw) {
      if (t === "}") {
        sw.ins.arg = sw.parts.join(", ");
        sw = null;
      } else sw.parts.push(t.replace(/\s+/g, " "));
    } else if (mode === "code" && (mm = /^(\d+): (\w+)\s*(.*)$/.exec(t))) {
      const rest = mm[3] || "";
      const k = rest.indexOf("//");
      const arg = (k >= 0 ? rest.slice(0, k) : rest).trim().replace(/\s+/g, " ");
      const note = k >= 0 ? rest.slice(k + 2).trim() : "";
      const ins = { pc: +mm[1], op: mm[2], arg, note, line: null };
      cur.code.push(ins);
      if ((mm[2] === "tableswitch" || mm[2] === "lookupswitch") && arg.startsWith("{")) sw = { ins, parts: [] };
    } else if (mode === "code" && t && !/^\d+:/.test(t)) mode = "after";
  }
  finish();
  return methods;
}

async function classesInfo(outDir) {
  const files = listClassFiles(outDir);
  if (!files.length) return [];
  const r = await limited(() => exec("javap", ["-c", "-p", "-l", "-v", "-cp", outDir, ...files.map((f) => f.name)], { timeoutMs: 30000, cap: 8 * 1024 * 1024 }));
  const chunks = r.stdout.split(/^(?=Classfile )/m).filter((c) => c.startsWith("Classfile "));
  return files.map((f, idx) => {
    const buf = fs.readFileSync(f.file);
    const rel = path.sep + path.relative(outDir, f.file);
    const chunk = chunks.find((c) => c.split("\n")[0].trim().endsWith(rel)) || chunks[idx] || "";
    return {
      name: f.name,
      bytes: buf.length,
      major: buf.length >= 8 ? buf.readUInt16BE(6) : 0,
      minor: buf.length >= 6 ? buf.readUInt16BE(4) : 0,
      cpCount: buf.length >= 10 ? buf.readUInt16BE(8) : 0,
      headHex: buf.subarray(0, 48).toString("hex"),
      methods: parseJavap(chunk, f.name),
    };
  });
}

export async function bytecode(code) {
  const bad = precheck(code);
  if (bad) return { ...bad, compileOk: false, stderr: bad.error, classes: [] };
  const c = await compile(code);
  try {
    if (!c.compileOk) return { ok: false, compileOk: false, stderr: c.stderr, classes: [], mainClass: c.mainClass };
    const classes = await classesInfo(c.out);
    return { ok: true, compileOk: true, stderr: c.stderr, classes, mainClass: c.mainClass };
  } finally {
    rmDir(c.dir);
  }
}

// Compiles tools/xray into .xray-cache once, and again whenever a source file is newer.
function ensureTools() {
  const root = portalRoot();
  const src = path.join(root, "tools", "xray");
  const cache = path.join(root, ".xray-cache");
  const stamp = path.join(cache, "XRay.class");
  const files = fs.existsSync(src) ? fs.readdirSync(src).filter((f) => f.endsWith(".java")) : [];
  if (!files.length) return Promise.reject(new Error("X-ray tracer sources not found in tools/xray"));
  const newest = Math.max(...files.map((f) => fs.statSync(path.join(src, f)).mtimeMs));
  const built = fs.existsSync(stamp) ? fs.statSync(stamp).mtimeMs : 0;
  if (built >= newest) return Promise.resolve(cache);
  if (G.toolsReady) return G.toolsReady;
  G.toolsReady = (async () => {
    fs.mkdirSync(cache, { recursive: true });
    const r = await limited(() => exec("javac", [...JAVAC_FLAGS, "-encoding", "UTF-8", "-d", cache, ...files.map((f) => path.join(src, f))], { timeoutMs: 60000 }));
    if (r.code !== 0) throw new Error("Could not compile the X-ray tracer: " + r.stderr);
    return cache;
  })().finally(() => {
    G.toolsReady = null;
  });
  return G.toolsReady;
}

export async function xray(code, { maxSteps = 300, timeoutMs = 20000, key = "live" } = {}) {
  const base = { key, file: null, mainClass: null, source: typeof code === "string" ? code : "", ok: false, error: null, stdout: "", stderr: "", truncated: false, jdk: null, classes: [], steps: [] };
  const bad = precheck(code);
  if (bad) return { ...base, error: bad.error };
  base.jdk = javaInfo().version;
  let cache;
  try {
    cache = await ensureTools();
  } catch (e) {
    return { ...base, error: String(e.message || e) };
  }
  const c = await compile(code);
  try {
    base.file = c.fileName;
    base.mainClass = c.mainClass;
    if (!c.compileOk) return { ...base, error: c.stderr, stderr: c.stderr };
    if (!c.mainClass) return { ...base, error: NO_MAIN, classes: await classesInfo(c.out) };
    const outJson = path.join(c.dir, "trace.json");
    const args = ["-XX:+UseSerialGC", "-Xshare:auto", "-XX:TieredStopAtLevel=1", "-cp", cache, "XRay", c.out, c.mainClass, outJson, String(maxSteps), String(timeoutMs)];
    const [r, classes] = await Promise.all([
      limited(() => exec("java", args, { cwd: c.dir, timeoutMs: timeoutMs + 15000, cap: 1024 * 1024 })),
      classesInfo(c.out),
    ]);
    let t;
    try {
      t = JSON.parse(fs.readFileSync(outJson, "utf8"));
    } catch {
      const why = r.timedOut ? "the tracer timed out" : cleanPaths(r.stderr, c.dir).trim() || `exit code ${r.code}`;
      return { ...base, classes, error: "X-ray failed: " + why };
    }
    return {
      key,
      file: c.fileName,
      mainClass: c.mainClass,
      source: code,
      ok: !!t.ok,
      error: t.error ?? null,
      stdout: t.stdout ?? "",
      stderr: cleanPaths(t.stderr ?? "", c.dir),
      truncated: !!t.truncated,
      jdk: t.jdk || base.jdk,
      classes,
      steps: t.steps || [],
    };
  } finally {
    rmDir(c.dir);
  }
}
