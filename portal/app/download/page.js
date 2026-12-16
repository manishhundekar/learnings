import Link from "next/link";
import { headers } from "next/headers";
import { listDownloads, humanSize } from "@/lib/downloads.js";
import CodeBlock from "@/components/CodeBlock.js";

export const dynamic = "force-dynamic";
export const metadata = { title: "Get Java Quest" };

const RUN = "docker run -d --name java-quest -p 3000:3000 -v java-quest-state:/app/state --restart unless-stopped java-quest-portal:latest";

export default async function DownloadPage() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const here = `${proto}://${host}`;
  const files = listDownloads();
  return (
    <main className="wrap dl" style={{ "--acc": "#22d3ee" }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="kicker">Java Quest · get the app</div>
          <h1 className="big">⬇️ Use it on any device</h1>
        </div>
        <Link className="btn" href="/">☕ Open the portal</Link>
      </div>

      <section className="dl-ways">
        <div className="dl-way">
          <div className="dl-ic">🌐</div>
          <h3>1. Just open it</h3>
          <p className="muted">Same Wi-Fi or public link: open this address in any browser.</p>
          <CodeBlock title="Portal address" src={here} plain />
        </div>
        <div className="dl-way">
          <div className="dl-ic">🐳</div>
          <h3>2. Run your own copy</h3>
          <p className="muted">Download the image for your machine, load it, run it, open localhost:3000.</p>
          <CodeBlock title="Load" src={"docker load -i <downloaded-file>.tar.gz"} plain />
          <CodeBlock title="Run" src={RUN} plain />
        </div>
      </section>

      <h2 className="dl-h">Downloads</h2>
      {files.length === 0 ? (
        <p className="muted">No files published yet. On the host run <code>docker/export.sh</code>.</p>
      ) : (
        <div className="dl-files">
          {files.map((f) => (
            <a key={f.name} className="dl-file" href={`/api/download/${encodeURIComponent(f.name)}`} download>
              <span className="dl-fi">{f.icon}</span>
              <span className="dl-fm">
                <b>{f.label}</b>
                <span className="muted">{f.hint}</span>
                <code>{f.name}</code>
                {f.sha && <small className="muted" title="SHA-256">sha256 {f.sha.slice(0, 16)}…</small>}
              </span>
              <span className="dl-sz">{humanSize(f.size)}<i>⬇️</i></span>
            </a>
          ))}
        </div>
      )}
    </main>
  );
}
