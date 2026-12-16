import { NextResponse } from "next/server";
import { getUsers, publicUser, SESSION_COOKIE } from "@/lib/server.js";

export async function POST(req) {
  const { username = "", password = "", role } = await req.json().catch(() => ({}));
  const user = getUsers().find((u) => u.username === username.trim().toLowerCase() && u.password === password);
  if (!user) return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  if (role && user.role !== role) return NextResponse.json({ error: role === "tutor" ? "This is the tutor door. Students, please use the student door." : "Tutors, please use the tutor door." }, { status: 403 });
  const res = NextResponse.json({ user: publicUser(user) });
  res.cookies.set(SESSION_COOKIE, Buffer.from(JSON.stringify({ u: user.username })).toString("base64"), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12
  });
  return res;
}
