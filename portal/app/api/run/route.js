import { NextResponse } from "next/server";
import { getSession } from "@/lib/server.js";
import { javaInfo, runJava } from "@/lib/java.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!(await getSession())) return NextResponse.json({ error: "login required" }, { status: 401 });
  if (!javaInfo().ok) return NextResponse.json({ ok: false, error: "Java is not installed on the server" });
  const body = await req.json().catch(() => ({}));
  if (typeof body.code !== "string") return NextResponse.json({ ok: false, error: "code is required" }, { status: 400 });
  return NextResponse.json(await runJava(body.code, { stdin: typeof body.stdin === "string" ? body.stdin : "" }));
}
