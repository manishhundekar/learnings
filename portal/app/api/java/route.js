import { NextResponse } from "next/server";
import { getSession } from "@/lib/server.js";
import { javaInfo } from "@/lib/java.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "login required" }, { status: 401 });
  const info = javaInfo();
  return NextResponse.json(info.ok ? info : { ...info, error: "Java is not installed on the server" });
}
