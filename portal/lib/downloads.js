import fs from "node:fs";
import path from "node:path";

export const downloadDir = () => process.env.DOWNLOAD_DIR || path.join(process.cwd(), "downloads");
export const SAFE_NAME = /^[\w][\w.-]*$/;

const KINDS = [
  [/arm64/, "🍏", "Docker image · ARM", "Apple Silicon Macs, Raspberry Pi, ARM servers"],
  [/amd64/, "🪟", "Docker image · Intel / AMD", "Windows, Linux PCs, Intel Macs, most cloud servers"],
  [/source/, "📦", "Source code", "No Docker? Install Node 20+ and JDK 21, unzip, then in java-quest/portal: npm ci && npm run build && npm start"],
];

export function listDownloads() {
  const dir = downloadDir();
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => SAFE_NAME.test(f) && !f.endsWith(".sha256") && fs.statSync(path.join(dir, f)).isFile())
    .sort()
    .map((f) => {
      const st = fs.statSync(path.join(dir, f));
      const k = KINDS.find(([re]) => re.test(f)) || [null, "📁", "File", ""];
      const shaFile = path.join(dir, `${f}.sha256`);
      const sha = fs.existsSync(shaFile) ? fs.readFileSync(shaFile, "utf8").trim().split(/\s+/)[0] : null;
      return { name: f, size: st.size, mtime: st.mtime.toISOString(), icon: k[1], label: k[2], hint: k[3], sha };
    });
}

export function humanSize(n) {
  const u = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(i ? 1 : 0)} ${u[i]}`;
}
