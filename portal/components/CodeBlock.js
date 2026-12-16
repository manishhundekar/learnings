"use client";
import { useState } from "react";
import { highlightJava } from "@/lib/client.js";

export default function CodeBlock({ title, src, plain, download }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard?.writeText(src);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }
  function save() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([src], { type: "text/x-java" }));
    a.download = download;
    a.click();
  }
  return (
    <div className="win">
      <div className="bar2"><i /><i /><i />{title}<span className="sp" />
        {download && <button onClick={save}>⬇ .java</button>}
        <button onClick={copy}>{copied ? "Copied!" : "Copy"}</button>
      </div>
      {plain ? <pre className="term" style={{ minHeight: 0 }}>{src}</pre> : <pre className="code" dangerouslySetInnerHTML={{ __html: highlightJava(src) }} />}
    </div>
  );
}
