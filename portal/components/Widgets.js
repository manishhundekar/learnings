"use client";
import { useEffect, useRef, useState } from "react";
import { renderVisual } from "@/shared/vis.js";
import { renderUml, diffHtml } from "@/shared/uml.js";
import { mountXray } from "@/shared/xray.js";
import { mountBits } from "@/shared/bits.js";
import { mountCafe } from "@/shared/cafe.js";

export function Visual({ v, className = "" }) {
  if (!v) return null;
  return <div className={`visual ${className}`} dangerouslySetInnerHTML={{ __html: renderVisual(v) }} />;
}

export function Uml({ classes }) {
  if (!classes || !classes.length) return null;
  return <div className="uwrap" dangerouslySetInnerHTML={{ __html: renderUml(classes) }} />;
}

export function Diff({ before, after, notes }) {
  const d = diffHtml(before || "", after || "", notes);
  return (
    <div>
      {before ? <div className="row" style={{ marginBottom: 8, fontSize: 13 }}><span className="pill done">+{d.add} added</span><span className="pill" style={{ color: "#ffc2d3" }}>-{d.del} removed</span></div> : null}
      <div dangerouslySetInnerHTML={{ __html: d.html }} />
    </div>
  );
}

const cache = {};
export function useTrace(url) {
  const [state, setState] = useState(() => (url && cache[url] ? { trace: cache[url] } : { loading: !!url }));
  useEffect(() => {
    if (!url) return;
    if (cache[url]) { setState({ trace: cache[url] }); return; }
    let live = true;
    setState({ loading: true });
    fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`)))).then((t) => { cache[url] = t; live && setState({ trace: t }); }).catch((e) => live && setState({ error: `Trace not generated yet (${e.message}). Run npm run xray.` }));
    return () => { live = false; };
  }, [url]);
  return state;
}

export function Xray({ url, trace, title, beats, compact }) {
  const ref = useRef(null);
  const loaded = useTrace(trace ? null : url);
  const t = trace || loaded.trace;
  useEffect(() => {
    if (!t || !ref.current) return;
    const h = mountXray(ref.current, t, { title, beats, compact });
    return () => h.destroy();
  }, [t, title, beats, compact]);
  if (!t) return <div className="xr empty">{loaded.error || "Loading the X-ray..."}</div>;
  return <div ref={ref} />;
}

export function BitsLab({ classHead, tab }) {
  const ref = useRef(null);
  useEffect(() => {
    const h = mountBits(ref.current, { classHead, tab });
    return () => h.destroy();
  }, [classHead, tab]);
  return <div ref={ref} />;
}

export function CafeSim({ step }) {
  const ref = useRef(null);
  useEffect(() => {
    const h = mountCafe(ref.current, { step });
    return () => h.destroy();
  }, [step]);
  return <div ref={ref} />;
}
