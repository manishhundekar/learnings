import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { downloadDir, SAFE_NAME } from "@/lib/downloads.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  const { file } = await params;
  if (!SAFE_NAME.test(file)) return new Response("Not found", { status: 404 });
  const full = path.join(downloadDir(), file);
  let st;
  try { st = fs.statSync(full); } catch { return new Response("Not found", { status: 404 }); }
  if (!st.isFile()) return new Response("Not found", { status: 404 });
  const head = {
    "Content-Type": "application/octet-stream",
    "Content-Disposition": `attachment; filename="${file}"`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
    let end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
    if (start > end || start >= st.size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${st.size}` } });
    const body = Readable.toWeb(fs.createReadStream(full, { start, end }));
    return new Response(body, { status: 206, headers: { ...head, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${st.size}` } });
  }
  return new Response(Readable.toWeb(fs.createReadStream(full)), { headers: { ...head, "Content-Length": String(st.size) } });
}
