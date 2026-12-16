import { NextResponse } from "next/server";
import { getSession, getProgress, allProgress, updateProgress, resetProgress, allTopicsDone, pickJarProject, TOPIC_IDS } from "@/lib/server.js";

const XP_TOPIC = 100;
const XP_SETUP = 50;

export async function GET(req) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  if (new URL(req.url).searchParams.get("all") && s.role === "tutor") return NextResponse.json(allProgress());
  return NextResponse.json(getProgress(s.username));
}

export async function POST(req) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === "reset") {
    if (s.role !== "tutor") return NextResponse.json({ error: "Tutor only" }, { status: 403 });
    resetProgress(body.target, body.what);
    return NextResponse.json({ ok: true });
  }

  if (action === "setup") {
    return NextResponse.json(updateProgress(s.username, (p) => {
      if (!p.setupDone) p.xp += XP_SETUP;
      p.setupDone = true;
    }));
  }

  if (action === "quiz") {
    const id = Number(body.topicId);
    if (!TOPIC_IDS.includes(id)) return NextResponse.json({ error: "Unknown topic" }, { status: 400 });
    return NextResponse.json(updateProgress(s.username, (p) => {
      p.quiz = { ...p.quiz, [id]: Math.max(p.quiz[id] || 0, Number(body.score) || 0) };
    }));
  }

  if (action === "complete") {
    const id = Number(body.topicId);
    if (!TOPIC_IDS.includes(id)) return NextResponse.json({ error: "Unknown topic" }, { status: 400 });
    return NextResponse.json(updateProgress(s.username, (p) => {
      if (!p.completed.includes(id)) {
        p.completed = [...p.completed, id].sort((a, b) => a - b);
        p.xp += XP_TOPIC;
      }
    }));
  }

  if (action === "jar") {
    if (s.role === "tutor") return NextResponse.json({ id: pickJarProject(allProgress()), preview: true });
    const p = getProgress(s.username);
    if (!allTopicsDone(p)) return NextResponse.json({ error: "Complete every topic tile first" }, { status: 403 });
    if (p.jar) return NextResponse.json(p.jar);
    return NextResponse.json(updateProgress(s.username, (me, all) => {
      me.jar = { id: pickJarProject(all), pickedAt: new Date().toISOString() };
      me.xp += 200;
      return me.jar;
    }));
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
