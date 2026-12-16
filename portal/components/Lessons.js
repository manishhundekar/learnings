"use client";
import { Fragment, useEffect, useState } from "react";
import CodeBlock from "@/components/CodeBlock.js";
import CodeEditor from "@/components/CodeEditor.js";
import { Visual } from "@/components/Widgets.js";
import { highlightJava as hl } from "@/shared/java.js";

export const STAGE = { javac: "⚙️", JVM: "☕", Memory: "🧠", Bytes: "🔢", GC: "🧹", Threads: "🧵", Linker: "🔗", ClassLoader: "📥", Runtime: "🏃", CPU: "🖥️" };

const SPLIT = /(?<=[.!?])\s+(?=[A-Z0-9"'(])/;
const RICH = /\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*\(\)|\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w+)+\b|\b[a-z]+[A-Z]\w*\b|\b[a-z]+_\d\b/g;
const FLOW_ICONS = ["🎯", "⚙️", "✨", "🔁", "🧩", "🚀"];

export function Rich({ s }) {
  const out = [];
  let last = 0;
  for (const m of String(s || "").matchAll(RICH)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<code key={m.index}>{m[0]}</code>);
    last = m.index + m[0].length;
  }
  out.push(String(s || "").slice(last));
  return <>{out}</>;
}

function FlowChart({ paras }) {
  return (
    <section className="panel ls-flowp">
      <div className="kicker">💡 Understand it, step by step</div>
      <div className="ls-flow" style={{ "--n": Math.min(paras.length, 3) }}>
        {paras.map((p, i) => {
          const [h, ...rest] = p.split(SPLIT);
          return (
            <div key={i} className="ls-fn" style={{ animationDelay: `${i * 120}ms` }}>
              <div className="ls-fi"><span>{FLOW_ICONS[i % FLOW_ICONS.length]}</span><em>{i + 1}</em></div>
              <b><Rich s={h} /></b>
              {rest.length > 0 && <p><Rich s={rest.join(" ")} /></p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Pipeline({ stages }) {
  const [on, setOn] = useState(0);
  const [st, txt] = stages[on];
  return (
    <section className="panel ls-pipe">
      <div className="kicker">🔬 Behind the scenes · tap a stage</div>
      <div className="pipe">
        <div className="pipe-n src"><span>📄</span><b>your code</b></div>
        {stages.map(([name], i) => (
          <Fragment key={i}>
            <i className={`pipe-ar ${i <= on ? "lit" : ""}`} />
            <button className={`pipe-n ${i === on ? "on" : ""} ${i < on ? "past" : ""}`} onClick={() => setOn(i)}><span>{STAGE[name] || "▸"}</span><b>{name}</b></button>
          </Fragment>
        ))}
      </div>
      <div className="pipe-d" key={on}>
        <span className="pipe-big">{STAGE[st] || "▸"}</span>
        <div><b>{st}</b><p><Rich s={txt} /></p></div>
        <div className="pipe-step">
          <button className="btn sm" disabled={on === 0} onClick={() => setOn(on - 1)}>◀</button>
          <small>{on + 1} / {stages.length}</small>
          <button className="btn sm" disabled={on === stages.length - 1} onClick={() => setOn(on + 1)}>▶</button>
        </div>
      </div>
    </section>
  );
}

export function Listing({ l }) {
  return (
    <section className="panel ls-list">
      <div className="kicker">🧾 {l.title} · read it line by line</div>
      <div className="lst">
        {l.lines.map(([c, n], i) => (
          <div key={i} className={`lst-r ${/\);$/.test(c) ? "hd" : ""}`} style={{ animationDelay: `${i * 45}ms` }}>
            <code>{c}</code>{n ? <><i>➜</i><span>{n}</span></> : <span />}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Analogy({ a }) {
  if (!a) return null;
  return (
    <div className="panel anl">
      <div className="anl-ico">{a.icon}</div>
      <div className="anl-txt"><div className="kicker">🧠 Remember it like this</div><h3>{a.title}</h3><p>“{a.mantra}”</p></div>
      <div className="anl-pairs">{a.pairs.map(([j, e], i) => <div key={i} style={{ animationDelay: `${i * 70}ms` }}><code>{j}</code><i>≈</i><span>{e}</span></div>)}</div>
    </div>
  );
}

export default function Lessons({ lessons, topicId, start = 0, analogy }) {
  const key = `learn-t${topicId}`;
  const [cur, setCur] = useState(Math.min(start, lessons.length - 1));
  const [solved, setSolved] = useState({});
  const [pick, setPick] = useState(null);
  const [edit, setEdit] = useState(false);
  useEffect(() => { try { setSolved(JSON.parse(localStorage.getItem(key)) || {}); } catch {} }, [key]);
  useEffect(() => { setPick(null); setEdit(false); }, [cur]);
  const L = lessons[cur];
  const go = (i) => { setCur(i); document.querySelector(".ls-main")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const answer = (i) => {
    setPick(i);
    if (i === L.check?.answer) { const n = { ...solved, [cur]: true }; setSolved(n); localStorage.setItem(key, JSON.stringify(n)); }
  };
  const done = Object.keys(solved).length;

  return (
    <>
    <Analogy a={analogy} />
    <div className="ls">
      <aside className="panel ls-nav">
        <div className="ls-navhd"><div className="kicker">📚 Concepts</div><b>{done}/{lessons.length}</b></div>
        <div className="ls-bar"><i style={{ width: `${(done / lessons.length) * 100}%` }} /></div>
        <ol>
          {lessons.map((l, i) => (
            <li key={i}><button className={`${i === cur ? "on" : ""} ${solved[i] ? "ok" : ""}`} onClick={() => go(i)}><span>{solved[i] ? "✓" : i + 1}</span>{l.icon} {l.title}</button></li>
          ))}
        </ol>
      </aside>

      <article className="ls-main" key={cur}>
        <header className="panel ls-head">
          <div className="kicker">Concept {cur + 1} of {lessons.length}<a className="ls-present" href={`/presentation/index.html#t${topicId}-L${L.id}`} target="_blank" rel="noreferrer">🎞️ Present as slides</a></div>
          <h2>{L.icon} {L.title}</h2>
          {L.hook && <p className="ls-hook">{L.hook}</p>}
          {L.remember && <div className="ls-rem"><span>🧠 Remember</span>{L.remember}</div>}
        </header>

        <section className={`ls-top ${L.visual ? "" : "solo"}`}>
          {L.visual && <div className="panel ls-vis"><div className="kicker">🖼 Picture it</div><Visual v={L.visual} /></div>}
          {L.rules?.length > 0 && (
            <div className="ls-keys">
              <div className="kicker">📏 Rules to remember</div>
              {L.rules.map((r, i) => <div key={i} className="ls-key" style={{ animationDelay: `${i * 90}ms` }}><span>{i + 1}</span><p><Rich s={r} /></p></div>)}
            </div>
          )}
        </section>

        {L.explain?.length > 0 && <FlowChart paras={L.explain} />}

        {L.listing && <Listing l={L.listing} />}

        {L.behind?.length > 0 && <Pipeline key={`p${cur}`} stages={L.behind} />}

        {L.code && (
          <section className="panel ls-code">
            <div className="exhd">
              <div className="kicker">💻 See it in code</div>
              <span />
              <div className="seg">
                <button className={edit ? "" : "on"} onClick={() => setEdit(false)}>📄 Read</button>
                <button className={edit ? "on" : ""} onClick={() => setEdit(true)}>✏️ Edit and run</button>
              </div>
            </div>
            {edit ? (
              <CodeEditor key={`e${cur}`} initial={L.code.src} file={L.code.file} expected={L.code.output} storageKey={`l${topicId}-${cur}`} height="360px" />
            ) : (
              <div className="codegrid">
                <div className="pbody"><CodeBlock title={`${L.code.file}.java`} src={L.code.src} download={`${L.code.file}.java`} /></div>
                <div className="win"><div className="bar2"><i /><i /><i />output</div><pre className="term">{L.code.output}</pre></div>
              </div>
            )}
          </section>
        )}

        {(L.mistake || L.tip) && (
          <section className="ls-row">
            {L.mistake && (
              <div className="panel pit ls-mistake">
                <div className="kicker">⚠️ Common mistake</div>
                <div className="bg"><div><small>❌ wrong</small><pre dangerouslySetInnerHTML={{ __html: hl(L.mistake.bad) }} /></div><div><small>✅ right</small><pre dangerouslySetInnerHTML={{ __html: hl(L.mistake.good) }} /></div></div>
                <p><Rich s={L.mistake.why} /></p>
              </div>
            )}
            {L.tip && <div className="panel ls-tip"><div className="kicker">🎤 Interview tip</div><p><Rich s={L.tip} /></p></div>}
          </section>
        )}

        {L.check && (
          <section className="panel ls-check">
            <div className="kicker">🎯 Quick check</div>
            <h4>{L.check.q}</h4>
            <div className="ls-opts">
              {L.check.options.map((o, i) => (
                <button key={i} className={pick === null ? "" : i === L.check.answer ? "right" : i === pick ? "wrong" : "dim"} disabled={pick !== null && pick === L.check.answer} onClick={() => answer(i)}>
                  <span>{String.fromCharCode(65 + i)}</span><code>{o}</code>
                </button>
              ))}
            </div>
            {pick !== null && <p className={`ls-why ${pick === L.check.answer ? "ok" : ""}`}>{pick === L.check.answer ? "✅ Correct. " : "❌ Not quite. "}<Rich s={L.check.why} /></p>}
          </section>
        )}

        <footer className="pr-foot">
          <button className="btn" disabled={cur === 0} onClick={() => go(cur - 1)}>◀ {cur > 0 ? lessons[cur - 1].title : "Back"}</button>
          {cur < lessons.length - 1 && <button className="btn pri" onClick={() => go(cur + 1)}>{lessons[cur + 1].title} ▶</button>}
        </footer>
      </article>
    </div>
    </>
  );
}
