"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import course from "@/data/course.js";
import { accent, api, confetti } from "@/lib/client.js";
import CodeBlock from "@/components/CodeBlock.js";
import CodeEditor from "@/components/CodeEditor.js";
import { Visual, Xray } from "@/components/Widgets.js";
import Practical from "@/components/Practical.js";
import Lessons, { Analogy, STAGE } from "@/components/Lessons.js";
import { highlightJava as hl } from "@/shared/java.js";

const TABS = [["slides", "🎬", "Slides"], ["learn", "💡", "Concepts"], ["examples", "🌍", "Examples"], ["hood", "🔬", "Under the hood"], ["cafe", "🧪", "Use case"], ["lab", "💻", "Code lab"], ["interview", "🎤", "Interview"], ["quiz", "🎯", "Quiz"]];
const LEVEL = { easy: "🟢", medium: "🟠", hard: "🔴" };

function Points({ items }) {
  return <ul className="pts">{(items || []).map((p, i) => <li key={i} style={{ animationDelay: `${i * 70}ms` }}>{p}</li>)}</ul>;
}

export default function TopicView({ topicId, completed, tutor, tabsOn = {}, lessons = [] }) {
  const live = (k) => tabsOn[k] !== false;
  const shown = TABS.filter(([k]) => tutor || live(k));
  const first = (shown.find(([k]) => live(k)) || shown[0])[0];
  const quizOn = shown.some(([k]) => k === "quiz");
  const router = useRouter();
  const t = course.topics.find((x) => x.id === topicId);
  const cafe = t.cafe;
  const prevCafe = course.topics.find((x) => x.id === t.id - 1)?.cafe;
  const [tab, setTab] = useState(first);
  const [seen, setSeen] = useState(new Set([first]));
  const [picked, setPicked] = useState({});
  const [done, setDone] = useState(completed);
  const [prog, setProg] = useState(0);
  const [openQ, setOpenQ] = useState({});
  const [lessonAt, setLessonAt] = useState(0);
  const [openB, setOpenB] = useState(0);
  const [prac, setPrac] = useState({});
  const prev = course.topics.find((x) => x.id === t.id - 1);
  const next = course.topics.find((x) => x.id === t.id + 1);
  const quiz = [...t.quiz, ...(t.quizMore || [])];
  const allRight = !quizOn || quiz.every((q, i) => picked[i] === q.answer);
  const score = quiz.filter((q, i) => picked[i] === q.answer).length;

  const programs = useMemo(() => {
    const list = [{ k: "main", label: `📘 ${t.code.file}`, file: t.code.file, src: t.code.src, out: t.code.output }];
    if (t.xray) list.push({ k: "xr", label: `🔬 ${t.xray.file}${t.xray.file === t.code.file ? " (X-ray)" : ""}`, file: t.xray.file, src: t.xray.src, out: t.xray.output, beats: t.xray.beats });
    if (cafe) list.push({ k: "cafe", label: `🧪 Use case step ${cafe.step}`, file: "CampusCafe", src: cafe.code, out: cafe.output, beats: cafe.beats });
    list.push({ k: "blank", label: "✨ Blank", file: "Main", src: "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello from my own code!\");\n    }\n}\n", out: "" });
    return list.filter((p) => p.src);
  }, [t, cafe]);

  useEffect(() => {
    const sync = () => {
      const h = location.hash.slice(1);
      const k = h === "project" ? "cafe" : h;
      if (shown.some(([x]) => x === k)) open(k);
      else if (TABS.some(([x]) => x === k)) open(first);
    };
    sync();
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);

  function open(k) {
    setTab(k);
    setSeen((s) => new Set(s).add(k));
    history.replaceState(null, "", "#" + k);
  }
  function openInLab(k) {
    const i = programs.findIndex((p) => p.k === k);
    if (i >= 0) setProg(i);
    open("lab");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openLesson(i) {
    setLessonAt(i);
    open("learn");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function choose(qi, oi) {
    const np = { ...picked, [qi]: oi };
    setPicked(np);
    if (oi === quiz[qi].answer && quiz.every((q, i) => np[i] === q.answer)) {
      confetti(80);
      if (!tutor) api({ action: "quiz", topicId: t.id, score: 100 });
    }
  }
  async function complete() {
    if (!tutor) await api({ action: "complete", topicId: t.id });
    setDone(true);
    confetti(200);
    router.refresh();
  }

  const doneBar = (
    <div className="donebar panel">
      <div>
        <b>{done ? "🏅 Topic cleared!" : allRight ? !quizOn ? "Done exploring? Claim your XP." : "All correct! Claim your XP." : "Answer every question correctly to clear this tile."}</b>
        <div className="muted">+100 XP per topic {tutor && "(tutor preview, nothing is saved)"}</div>
      </div>
      <div className="row">
        <button className="btn pri" disabled={!allRight || done} onClick={complete}>{done ? "Cleared ✓" : "Complete topic 🏁"}</button>
        {done && (next ? <Link className="btn ok" href={`/topic/${next.id}`}>Next topic ▶</Link> : <Link className="btn ok" href="/jar">Open the jar 🫙</Link>)}
      </div>
    </div>
  );
  const P = programs[prog] || programs[0];
  const labOn = shown.some(([k]) => k === "lab");
  const learnOn = shown.some(([k]) => k === "learn") && lessons.length > 0;
  const lessonLink = (i) => learnOn ? <button className="btn sm" onClick={(e) => { e.stopPropagation(); openLesson(i); }}>📖 Concept {i + 1}</button> : null;
  const checks = lessons.map((l, i) => ({ ...l.check, i, title: l.title })).filter((c) => c.q);
  const pracScore = checks.filter((c) => prac[c.i] === c.answer).length;

  return (
    <main className="wrap wide" style={{ "--acc": accent(t.id) }}>
      <section className="thead">
        <div className="num">{String(t.id).padStart(2, "0")}</div>
        <div>
          <div className="kicker">Topic {t.id} of {course.topics.length} · {t.minutes} min {done && "· ✅ cleared"}</div>
          <h1 className="big">{t.icon} {t.title}</h1>
          <p className="muted" style={{ fontSize: 17 }}>{t.tagline}</p>
        </div>
        <div className="row">
          {prev && <Link className="btn" href={`/topic/${prev.id}`}>◀ {prev.id}</Link>}
          <Link className="btn" href="/dashboard">🗺️ Map</Link>
          {next && <Link className="btn" href={`/topic/${next.id}`}>{next.id} ▶</Link>}
        </div>
      </section>

      <nav className="tabs">
        {shown.map(([k, ic, l]) => <button key={k} className={`tab ${tab === k ? "on" : ""} ${seen.has(k) ? "seen" : ""} ${live(k) ? "" : "off"}`} title={live(k) ? undefined : "Hidden for students (data/student-tabs.json)"} onClick={() => open(k)}><span>{ic}</span>{l}{!live(k) && " 🙈"}</button>)}
      </nav>

      <div key={tab} className="fade">
        {tab === "slides" && (
          <>
            <iframe className="slides" src={`/presentation/index.html?embed=1#t${t.id}`} title="Topic slides" allowFullScreen />
            <p className="muted hint">Every concept of this topic as slides. Click inside, then use ← → (Shift+→ jumps to the next concept, hover the top bar to jump anywhere, O shows all slides, F full screen).</p>
          </>
        )}

        {tab === "learn" && lessons.length > 0 && <Lessons key={lessonAt} lessons={lessons} topicId={t.id} start={lessonAt} analogy={t.analogy} />}
        {tab === "learn" && !lessons.length && (
          <div className="cgrid">
            {[...t.concepts, ...(t.deep || [])].map((c, i) => (
              <div key={i} className={`panel ccard ${i >= t.concepts.length ? "deep" : ""}`} style={{ animationDelay: `${i * 70}ms` }}>
                <h3><span>{i + 1}</span>{c.title}{i >= t.concepts.length && <em className="tag">deep dive</em>}</h3>
                <Visual v={c.visual} />
                <Points items={c.points} />
              </div>
            ))}
          </div>
        )}

        {tab === "examples" && (
          <div className="exw">
            <Analogy a={t.analogy} />
            <div className="panel realhero">
              <div className="bigico">{t.icon}</div>
              <div>
                <div className="kicker">Everyday picture</div>
                <h2>{t.realLife.title}</h2>
                <div className="realmap">{t.realLife.map.map(([a, b], i) => <div key={i} style={{ animationDelay: `${i * 80}ms` }}><span>{a}</span><span>➜</span><span>{b}</span></div>)}</div>
              </div>
            </div>
            <div className="exgrid">
              {(t.examples || []).map((x, i) => (
                <div key={i} className="panel excard" style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="exhd">
                    <span className="exico">{x.icon}</span>
                    <div><div className="kicker">Example {i + 1}</div><h3 className="exh">{x.title}</h3><p className="scen">{x.scenario}</p></div>
                    <Link className="btn pri" href={`/assignments?t=${t.id}&p=ex${i}`}>📝 Practise it</Link>
                  </div>
                  <div className="exbody2">
                    <div className="expic">
                      <Visual v={x.visual} />
                      <Points items={x.explain} />
                      {x.takeaway && <div className="take">🎯 {x.takeaway}</div>}
                    </div>
                    <div className="excode">
                      <CodeBlock title={`${x.code.file}.java`} src={x.code.src} download={`${x.code.file}.java`} />
                      <div className="win"><div className="bar2"><i /><i /><i />output{x.code.nondeterministic && <span className="pill" style={{ marginLeft: 8 }}>order may vary</span>}</div><pre className="term">{x.code.output}</pre></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "hood" && (
          <div className="hood">
            <div className="panel">
              <div className="kicker">Line-by-line X-ray · compiler + memory</div>
              <h3 className="exh">🔬 {t.xray?.title || t.code.file}</h3>
              {t.xray?.focus && <div className="row" style={{ marginBottom: 12 }}>{[].concat(t.xray.focus).map((f) => <span key={f} className="pill mono">{f}</span>)}</div>}
              <Xray url={`/xray/t${String(t.id).padStart(2, "0")}.json`} title={`${t.xray?.file || t.code.file}.java`} beats={t.xray?.beats} />
              <p className="muted hint">▶ plays · → steps · click a line to run to it · click a yellow value to see its bits · click a string to see its bytes</p>
            </div>
            <div className="cgrid">
              {(t.underTheHood || []).map((c, i) => (
                <div key={i} className="panel ccard" style={{ animationDelay: `${i * 70}ms` }}>
                  <h3><span>⚙</span>{c.title}</h3>
                  <Visual v={c.visual} />
                  <Points items={c.points} />
                </div>
              ))}
            </div>
            {lessons.some((l) => l.behind?.length) && (
              <div className="panel bhl">
                <div className="kicker">⚙️ Behind the scenes, concept by concept</div>
                {lessons.map((l, i) => l.behind?.length ? (
                  <div key={l.id} className={`bhl-row ${openB === i ? "open" : ""}`}>
                    <button className="bhl-h" onClick={() => setOpenB(openB === i ? -1 : i)}><span>{l.icon}</span><b>{i + 1}. {l.title}</b><small>{l.behind.map(([st]) => STAGE[st] || "▫️").join(" ")}</small><i>{openB === i ? "▲" : "▼"}</i></button>
                    {openB === i && <div className="bhl-b">{l.behind.map(([st, tx], j) => <div key={j} style={{ animationDelay: `${j * 80}ms` }}><b>{STAGE[st] || "▫️"} {st}</b><p>{tx}</p></div>)}{lessonLink(i)}</div>}
                  </div>
                ) : null)}
              </div>
            )}
            <Link href="/bits" className="panel bitslink"><span>🧮</span><div><b>Bits & Bytes Lab</b><small>flip bits, watch overflow, decode a .class file, see why 0.1 + 0.2 is not 0.3</small></div><b>→</b></Link>
          </div>
        )}

        {tab === "cafe" && (cafe ? (
          <Practical cafe={cafe} prevCafe={prevCafe} nextCafe={next?.cafe} total={course.topics.length} topicId={t.id} labOn={labOn} openInLab={openInLab} lessons={lessons} openLesson={learnOn ? openLesson : undefined} />
        ) : <div className="panel muted">Use case not generated yet.</div>)}

        {tab === "lab" && (
          <div className="lab">
            <div className="labpick">
              {programs.map((p, i) => <button key={p.k} className={i === prog ? "on" : ""} onClick={() => setProg(i)}>{p.label}</button>)}
              <Link className="labmore" href={`/assignments?t=${t.id}`}>📝 More practice in Assignments →</Link>
            </div>
            <CodeEditor key={P.k} initial={P.src} file={P.file} expected={P.out} storageKey={`t${t.id}-${P.k}`} beats={P.beats} />
          </div>
        )}

        {tab === "interview" && (
          <div className="iv">
            <div className="ivgrid">
              {(t.interview || []).map((q, i) => (
                <div key={i} className={`panel ivq ${openQ[i] ? "open" : ""}`} onClick={() => setOpenQ((o) => ({ ...o, [i]: !o[i] }))} style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="ivh"><span className="lvl">{LEVEL[q.level] || "⚪"} {q.level}</span><span className="muted">{openQ[i] ? "▲" : "tap to reveal ▼"}</span></div>
                  <h4>{q.q}</h4>
                  {openQ[i] && <div className="iva"><p>{q.a}</p>{q.tip && <div className="tip">💡 {q.tip}</div>}</div>}
                </div>
              ))}
            </div>
            {lessons.some((l) => l.tip) && (
              <>
                <div className="kicker" style={{ margin: "26px 0 12px" }}>💡 Interview tips from the concepts</div>
                <div className="tipgrid">{lessons.map((l, i) => l.tip ? <div key={l.id} className="panel ltip" style={{ animationDelay: `${i * 40}ms` }}><small>{l.icon} {l.title}</small><p>{l.tip}</p>{lessonLink(i)}</div> : null)}</div>
              </>
            )}
            <div className="kicker" style={{ margin: "26px 0 12px" }}>⚠️ Pitfalls: spot the bug</div>
            <div className="pitgrid">
              {[...(t.pitfalls || []), ...lessons.filter((l) => l.mistake?.bad).map((l) => ({ title: `${l.icon} ${l.title}`, ...l.mistake }))].map((p, i) => (
                <div key={i} className="panel pit">
                  <h4>{p.title}</h4>
                  <div className="bg"><div><small>❌ wrong</small><pre dangerouslySetInnerHTML={{ __html: hl(p.bad) }} /></div><div><small>✅ right</small><pre dangerouslySetInnerHTML={{ __html: hl(p.good) }} /></div></div>
                  <p>{p.why}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "quiz" && (
          <>
            <div className="qscore"><div className="qbar"><div style={{ width: `${(score / quiz.length) * 100}%` }} /></div><b>{score} / {quiz.length}</b></div>
            <div className="qgrid">
              {quiz.map((q, qi) => (
                <div key={qi} className="panel qcard">
                  <h4>{qi + 1}. {q.q}</h4>
                  {q.options.map((o, oi) => {
                    const sel = picked[qi] === oi;
                    return <button key={oi} className={`opt ${sel ? (oi === q.answer ? "right" : "wrong") : ""}`} onClick={() => choose(qi, oi)}>{String.fromCharCode(65 + oi)}. {o}</button>;
                  })}
                  <div className="why">{picked[qi] === undefined ? "" : picked[qi] === q.answer ? `✅ ${q.why}` : "Not quite, try another option!"}</div>
                </div>
              ))}
            </div>
            {doneBar}
            {checks.length > 0 && (
              <div className="prac">
                <div className="prac-h"><div><div className="kicker">🏋️ Practice round from the concepts</div><small className="muted">Optional warm-up, does not affect clearing the tile</small></div><div className="qscore" style={{ margin: 0, flex: 1 }}><div className="qbar"><div style={{ width: `${(pracScore / checks.length) * 100}%` }} /></div><b>{pracScore} / {checks.length}</b></div></div>
                <div className="qgrid">
                  {checks.map((c) => (
                    <div key={c.i} className="panel qcard">
                      <small className="muted">{lessons[c.i].icon} {c.title}</small>
                      <h4>{c.q}</h4>
                      {c.options.map((o, oi) => <button key={oi} className={`opt ${prac[c.i] === oi ? (oi === c.answer ? "right" : "wrong") : ""}`} onClick={() => setPrac((p) => ({ ...p, [c.i]: oi }))}>{String.fromCharCode(65 + oi)}. {o}</button>)}
                      <div className="why">{prac[c.i] === undefined ? "" : prac[c.i] === c.answer ? `✅ ${c.why}` : <>Not quite. {lessonLink(c.i)}</>}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {!quizOn && doneBar}
      </div>
    </main>
  );
}

