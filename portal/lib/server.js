import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import course from "@/data/course.js";

const dataDir = path.join(process.cwd(), "data");
const progressFile = process.env.PROGRESS_FILE || path.join(dataDir, "progress.json");
export const SESSION_COOKIE = "jq_session";
export const TOPIC_IDS = course.topics.map((t) => t.id);

export function getUsers() {
  return JSON.parse(fs.readFileSync(path.join(dataDir, "users.json"), "utf8")).users;
}

export function publicUser(u) {
  return { username: u.username, name: u.name, role: u.role, avatar: u.avatar };
}

export async function getSession() {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const { u } = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
    const user = getUsers().find((x) => x.username === u);
    return user ? publicUser(user) : null;
  } catch {
    return null;
  }
}

export async function requireSession(role) {
  const s = await getSession();
  if (!s) redirect("/");
  if (role && s.role !== role) redirect("/dashboard");
  return s;
}

function readAll() {
  try {
    return JSON.parse(fs.readFileSync(progressFile, "utf8"));
  } catch {
    return {};
  }
}

function writeAll(all) {
  fs.mkdirSync(path.dirname(progressFile), { recursive: true });
  fs.writeFileSync(progressFile, JSON.stringify(all, null, 2));
}

const blank = () => ({ setupDone: false, completed: [], quiz: {}, xp: 0, jar: null });

export function getProgress(username) {
  return { ...blank(), ...(readAll()[username] || {}) };
}

export function allProgress() {
  return readAll();
}

export function allTopicsDone(p) {
  return TOPIC_IDS.every((id) => p.completed.includes(id));
}

export function updateProgress(username, fn) {
  const all = readAll();
  const p = { ...blank(), ...(all[username] || {}) };
  const result = fn(p, all);
  all[username] = p;
  writeAll(all);
  return result ?? p;
}

export function resetProgress(username, what) {
  const all = readAll();
  if (!all[username]) return;
  if (what === "jar") all[username].jar = null;
  else delete all[username];
  writeAll(all);
}

// Pick randomly among the least-assigned projects so capstones spread evenly across the class.
export function pickJarProject(all) {
  const counts = Object.fromEntries(course.jarProjects.map((j) => [j.id, 0]));
  Object.values(all).forEach((p) => p.jar && counts[p.jar.id] !== undefined && counts[p.jar.id]++);
  const min = Math.min(...Object.values(counts));
  const pool = Object.keys(counts).filter((id) => counts[id] === min);
  return pool[Math.floor(Math.random() * pool.length)];
}

export const TAB_KEYS = ["slides", "learn", "examples", "hood", "cafe", "lab", "interview", "quiz"];

// Re-read on every request so edits to student-tabs.json apply on refresh.
export function getTabToggles(topicId) {
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(dataDir, "student-tabs.json"), "utf8"));
  } catch {}
  const merged = { ...(cfg.tabs || {}), ...(cfg.topics?.[String(topicId)] || {}) };
  const on = Object.fromEntries(TAB_KEYS.map((k) => [k, merged[k] !== false]));
  if (!TAB_KEYS.some((k) => on[k])) on.learn = true;
  return on;
}
