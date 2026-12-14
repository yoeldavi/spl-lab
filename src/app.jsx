import React, { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { T, Ico, Blocks, Reveal } from "./rich.jsx";
import { PdfView, PdfModal } from "./pdfview.jsx";
import { LECTURES } from "./data/index.js";
import { EXAMS as EX0 } from "./data/exams.js";
import { TUTS as TU0 } from "./data/tut1.js";
import { fixBidi } from "./data/index.js";
const EXAMS = fixBidi(EX0);
const TUTS = fixBidi(TU0);

// ---------- storage (per browser) ----------
const PFX = "splLab:v1:";
const mem = {};
const store = {
  get(k, d) { if (k in mem) return mem[k]; try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch {} },
};
function useStore(k, d) {
  const [v, setV] = useState(() => store.get(k, d));
  useEffect(() => { setV(store.get(k, d)); }, [k]);
  const set = (nv) => { const val = typeof nv === "function" ? nv(store.get(k, d)) : nv; store.set(k, val); setV(val); window.dispatchEvent(new Event("spl-store")); };
  return [v, set];
}
function useTick() {
  const [, s] = useState(0);
  useEffect(() => { const f = () => s((x) => x + 1); window.addEventListener("spl-store", f); return () => window.removeEventListener("spl-store", f); }, []);
}

// ---------- progress ----------
const examsOf = (n) => EXAMS.filter((e) => e.lec === n);
function prog(L) {
  const lecDone = store.get(`lec:${L.n}`, []).length;
  const lecTot = L.topics.length;
  const tut = TUTS[L.n];
  const tutDone = tut ? store.get(`tut:${L.n}`, []).length : 0;
  const tutTot = tut ? tut.sections.length : 0;
  const mcq = store.get(`mcq:${L.n}`, {});
  const mcqDone = Object.keys(mcq).length;
  const ex = examsOf(L.n);
  const exDone = ex.filter((e) => store.get(`ex:${e.id}`, false)).length;
  const labTot = L.mcq.length + ex.length;
  const labDone = mcqDone + exDone;
  const tot = lecTot + tutTot + labTot;
  const done = lecDone + tutDone + labDone;
  return { lecDone, lecTot, tutDone, tutTot, labDone, labTot, mcqDone, exDone, pct: tot ? Math.round((100 * done) / tot) : 0 };
}

function Ring({ pct, size = 44, sw = 4, label = true }) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flex: "none" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} className="ring-track" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} stroke={pct >= 100 ? "var(--ok)" : "var(--accent)"} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .5s" }} />
      {label && <text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle" className="mono" style={{ fontSize: size * 0.24, fontWeight: 700, fill: "var(--ink)" }}>{pct}%</text>}
    </svg>
  );
}

// ---------- routing via hash ----------
function parseHash() {
  const h = (location.hash || "").replace(/^#\/?/, "");
  const m = /^l(\d+)(?:[-/](\w+))?$/.exec(h);
  if (m) return { view: "week", n: +m[1], tab: m[2] || "home" };
  return { view: "path" };
}
const go = (r) => { location.hash = r.view === "path" ? "#path" : `#l${r.n}-${r.tab || "home"}`; };

// ---------- rail ----------
function Rail({ route, onPick }) {
  useTick();
  const all = LECTURES.map(prog);
  const avg = Math.round(all.reduce((a, p) => a + p.pct, 0) / all.length);
  return (
    <nav className="rail glass" aria-label="ניווט בקורס">
      <div className="rail-in">
        <div className="rail-brand">
          <span className="rail-logo"><Ico n="chip" s={20} /></span>
          <div><div className="rail-title">תכנות מערכות</div><div className="kicker">SPL · אוניברסיטת בן־גוריון</div></div>
        </div>
        <button className={"rail-path" + (route.view === "path" ? " on" : "")} onClick={() => onPick({ view: "path" })}>
          <Ring pct={avg} size={38} sw={3.5} />
          <span style={{ flex: 1, fontWeight: 600 }}>המסלול שלי</span>
          <span className="rail-path-ic"><Ico n="route" s={16} /></span>
        </button>
        <div className="rail-list">
          {LECTURES.map((L, i) => {
            const on = route.view === "week" && route.n === L.n;
            return (
              <button key={L.n} className={"rail-item" + (on ? " on" : "")} onClick={() => onPick({ view: "week", n: L.n, tab: "home" })}>
                <span className="rail-n">{L.n}</span>
                <span className="rail-name">{L.title}</span>
                <Ring pct={all[i].pct} size={26} sw={3} label={false} />
              </button>
            );
          })}
        </div>
        <p className="muted" style={{ fontSize: ".78rem", margin: ".8rem .4rem 0", lineHeight: 1.6 }}>ההתקדמות נשמרת בדפדפן הזה בלבד.</p>
      </div>
    </nav>
  );
}

// ---------- path view ----------
function PathView() {
  useTick();
  const all = LECTURES.map(prog);
  const avg = Math.round(all.reduce((a, p) => a + p.pct, 0) / all.length);
  const topics = all.reduce((a, p) => a + p.lecDone, 0), topicsT = all.reduce((a, p) => a + p.lecTot, 0);
  const qs = all.reduce((a, p) => a + p.labDone, 0), qsT = all.reduce((a, p) => a + p.labTot, 0);
  const nextIdx = all.findIndex((p) => p.pct < 100);
  return (
    <div className="enter">
      <div className="pagehead">
        <Ring pct={avg} size={78} sw={6} />
        <div>
          <span className="wk-pill">המסלול שלי</span>
          <h1 className="h1">9 הרצאות, מהמעבד ועד בסיס הנתונים</h1>
          <p className="muted" style={{ margin: 0 }}>הקורס של גיל אינציגר בנוי כמו מגדל: זיכרון ו-C++ למטה, מקביליות ב-Java באמצע, ותקשורת ובסיסי נתונים למעלה. כל קומה נשענת על הקודמת.</p>
        </div>
      </div>
      <div className="mp-stats">
        <div className="mp-stat"><b>{topics} / {topicsT}</b><span>נושאי הרצאה שהבנתם</span></div>
        <div className="mp-stat"><b>{qs} / {qsT}</b><span>שאלות ותרגילים שפתרתם</span></div>
        <div className="mp-stat"><b>{EXAMS.length}</b><span>שאלות ממבחני עבר, מסודרות לפי הרצאה</span></div>
      </div>
      {nextIdx >= 0 && (
        <div className="mp-next">
          <div style={{ flex: 1 }}><div className="kicker">הצעד הבא</div><div style={{ fontWeight: 600 }}>הרצאה {LECTURES[nextIdx].n}: {LECTURES[nextIdx].title}</div></div>
          <button className="btn btn-primary" onClick={() => go({ view: "week", n: LECTURES[nextIdx].n })}>להמשיך <Ico n="next" s={16} /></button>
        </div>
      )}
      {[["חלק א · זיכרון ו-C++", [1, 2, 3, 4]], ["חלק ב · מקביליות ב-Java", [5, 6, 7]], ["חלק ג · תקשורת ובסיסי נתונים", [8, 9]]].map(([g, ns]) => (
        <div key={g}>
          <div className="mp-group">{g}</div>
          <div className="mp-list">
            {ns.map((n) => {
              const L = LECTURES[n - 1], p = all[n - 1];
              const cls = p.pct >= 100 ? "c-done" : n - 1 === nextIdx ? "c-here" : p.pct > 0 ? "c-prog" : "";
              const part = (d, t) => <i className={d >= t && t > 0 ? "full" : ""}><b style={{ width: t ? `${(100 * d) / t}%` : "0%" }} /></i>;
              return (
                <div key={n} className={"mp-item " + cls}>
                  <div className="mp-rail"><span className="mp-node">{p.pct >= 100 ? <Ico n="check" s={18} /> : n}</span></div>
                  <button className="mp-card" onClick={() => go({ view: "week", n })}>
                    <div className="mp-head">
                      <span className="mp-title">{L.title}</span>
                      <span className="mp-tag" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{p.pct}%</span>
                    </div>
                    <div className="muted" style={{ fontSize: ".9rem", lineHeight: 1.6 }}>{L.sub}</div>
                    <div className="mp-parts">{part(p.lecDone, p.lecTot)}{part(p.tutDone, p.tutTot)}{part(p.labDone, p.labTot)}</div>
                    <div className="mp-legend"><span>הרצאה</span><span>תרגול</span><span>תרגילים</span></div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- week home ----------
function WeekHome({ L }) {
  useTick();
  const p = prog(L);
  const tut = TUTS[L.n];
  const Card = ({ cls, emoji, kind, name, desc, d, t, unit, tab, disabled }) => (
    <button className={"wk-card " + cls + (t && d >= t ? " done" : "")} disabled={disabled} onClick={() => go({ view: "week", n: L.n, tab })}>
      <div className="wk-top"><span className="wk-emoji">{emoji}</span><span className="wk-kind">{kind}</span>
        <span className="wk-badge">{disabled ? "בקרוב" : `${t ? Math.round((100 * d) / t) : 0}%`}</span></div>
      <div className="wk-name">{name}</div>
      <div className="wk-desc">{desc}</div>
      <div className="wk-go">
        {!disabled && <div className="seg">{Array.from({ length: Math.min(t, 16) }).map((_, i) => <i key={i} className={i < Math.round((d / t) * Math.min(t, 16)) ? "done" : ""} />)}</div>}
        <div className="wk-row"><span className="wk-stat">{disabled ? "חומר התרגול לשבוע הזה עוד לא הועלה" : `${d} / ${t} ${unit}`}</span>{!disabled && <span className="wk-cta">להתחיל <Ico n="next" s={15} /></span>}</div>
      </div>
    </button>
  );
  return (
    <div className="enter">
      <div className="pagehead">
        <Ring pct={p.pct} size={78} sw={6} />
        <div>
          <span className="wk-pill">הרצאה {L.n}</span>
          <h1 className="h1">{L.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{L.sub}</p>
        </div>
      </div>
      <div className="wk-grid">
        <Card cls="" emoji="📖" kind="הרצאה" name={`הרצאה ${L.n}: ${L.title}`} desc={L.lecDesc} d={p.lecDone} t={p.lecTot} unit="נושאים הושלמו" tab="lecture" />
        <Card cls="c-tut" emoji="✍️" kind="תרגול" name={tut ? tut.title : "תרגול"} desc={tut ? tut.desc : "כשתעלו את מצגת התרגול של השבוע (PS) והקבצים שלה, הלשונית הזו תתמלא בהסבר לכל שקף וקוד עם הערות לכל שורה."} d={p.tutDone} t={p.tutTot} unit="חלקים הושלמו" tab="tutorial" disabled={!tut} />
        <Card cls="c-lab" emoji="🧪" kind="פתרון תרגילים" name={`תרגילים לשבוע ${L.n}`} desc={`${L.mcq.length} שאלות אמריקאיות עם הסבר לכל תשובה${examsOf(L.n).length ? `, ו-${examsOf(L.n).length} שאלות ממבחני עבר עם פתרון מלא` : ""}.`} d={p.labDone} t={p.labTot} unit="תרגילים נפתרו" tab="lab" />
      </div>
      <div className="card srcbox">
        <div className="kicker" style={{ marginBottom: ".4rem" }}>מקורות השבוע</div>
        <div className="chips-wrap">
          <a className="chip" href={L.pdf} target="_blank" rel="noopener"><Ico n="file" s={14} /> <bdi>{L.file}</bdi> · עמ׳ {L.pages}</a>
          {L.readings.map((r) => <span key={r} className="chip"><Ico n="book" s={14} /> <bdi>{r}</bdi></span>)}
        </div>
      </div>
    </div>
  );
}

// ---------- topic pager (lecture + tutorial) ----------
function Pager({ items, doneKey, kind, L, pdf, onBack }) {
  const [done, setDone] = useStore(doneKey, []);
  const [i, setI] = useStore(doneKey + ":cur", 0);
  const [showPdf, setShowPdf] = useState(false);
  const idx = Math.min(i, items.length - 1);
  const it = items[idx];
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [idx]);
  const finish = () => {
    if (!done.includes(idx)) setDone([...done, idx]);
    if (idx < items.length - 1) setI(idx + 1); else onBack();
  };
  return (
    <div className={showPdf ? "split-on" : ""}>
      <div className="stickybar glass">
        <div className="backbar" style={{ marginBottom: ".6rem" }}>
          <button className="btn btn-sm" onClick={onBack}><Ico n="back" s={16} /> חזרה למסך השבוע</button>
          <span className="sec-head-title">{kind}</span>
          {pdf && <button className={"btn btn-sm" + (showPdf ? " btn-soft" : "")} onClick={() => setShowPdf(!showPdf)}><Ico n="file" s={15} /> {showPdf ? "הסתר מצגת" : "מצגת מקורית"}</button>}
        </div>
        <div className="pg-row">
          <div className="chips-row" style={{ flex: 1 }}>
            {items.map((x, k) => (
              <button key={k} className={"pgdot" + (k === idx ? " cur" : "") + (done.includes(k) ? " ok" : "")} onClick={() => setI(k)} title={x.t}>{done.includes(k) && k !== idx ? <Ico n="check" s={14} /> : k + 1}</button>
            ))}
          </div>
          <span className="muted" style={{ fontSize: ".85rem", whiteSpace: "nowrap" }}>{done.length} / {items.length} הושלמו</span>
        </div>
      </div>
      <div className="splitgrid">
        <div key={doneKey + idx} className="enter">
          {(it.lead || it.analogy) && (
            <div className="card story-card" style={{ overflow: "hidden" }}>
              <div className="story-head">
                <span className="story-ic"><Ico n="msg" s={18} /></span>
                <div><span className="story-kick">הסיפור במילים פשוטות</span><span className="story-big"><T x={it.lead} /></span></div>
              </div>
              {(it.analogy || it.flow || it.terms) && (
                <div className="story-body">
                  {it.analogy && <div className="story-analogy"><span className="story-badge" style={{ background: "var(--note)" }}><Ico n="bulb" s={15} /></span><div><b>תחשבו על זה כך: </b><T x={it.analogy} /></div></div>}
                  {it.flow && <ol className="story-flow">{it.flow.map((f, k) => <li key={k} style={{ "--fc": "var(--accent)" }}><span className="stepnum">{k + 1}</span><span><T x={f} /></span></li>)}</ol>}
                  {it.terms && <div className="chips-wrap" style={{ marginTop: ".9rem" }}>{it.terms.map(([a, b], k) => <span key={k} className="chip termchip"><b dir="ltr">{a}</b> · {b}</span>)}</div>}
                </div>
              )}
            </div>
          )}
          <article className="card topic">
            <div className="sec-title"><span className="sec-badge">{idx + 1}</span><h2 className="h2">{it.t}</h2></div>
            {it.src && <div className="kicker" style={{ marginTop: "-.6rem", marginBottom: ".8rem" }}>{it.src}</div>}
            <Blocks blocks={it.blocks} />
            <div className="topic-foot">
              {idx > 0 && <button className="btn" onClick={() => setI(idx - 1)}><Ico n="back" s={16} /> הקודם</button>}
              <span style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={finish}>
                <Ico n="check" s={16} /> {idx < items.length - 1 ? "הבנתי · לנושא הבא" : "הבנתי · סיום"}
              </button>
            </div>
          </article>
        </div>
        {showPdf && pdf && (
          <aside className="pdfpane">
            <div className="pdfhead"><span className="kicker">{L.file}</span><a className="btn btn-sm" href={pdf} target="_blank" rel="noopener"><Ico n="ext" s={14} /> בכרטיסייה חדשה</a></div>
            <PdfView src={pdf} height="calc(100vh - 230px)" />
          </aside>
        )}
      </div>
    </div>
  );
}

// ---------- lab (exercises) ----------
function MCQ({ q, i, n }) {
  const [ans, setAns] = useStore(`mcq:${n}`, {});
  const picked = ans[i];
  const answered = picked != null;
  return (
    <div className="card qcard">
      <div className="qhead"><span className="sec-badge sm">{i + 1}</span>{q.lvl && <span className="chip">{q.lvl}</span>}{answered && (picked === q.a ? <span className="chip okc">✓ נכון</span> : <span className="chip badc">✗ לא מדויק</span>)}</div>
      <div className="qtext"><T x={q.q} /></div>
      {q.code && <Blocks blocks={[{ t: "code", src: q.code, title: q.codeTitle || "code" }]} />}
      <div className="opts">
        {q.o.map((o, k) => {
          let c = "optbtn";
          if (answered) { if (k === q.a) c += " right"; else if (k === picked) c += " wrong"; }
          return (
            <button key={k} className={c} disabled={answered} onClick={() => setAns({ ...ans, [i]: k })}>
              <span className="optl">{"אבגדה"[k]}</span><span><T x={o} /></span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="why enter">
          <div className="kicker">למה?</div>
          <p style={{ margin: 0 }}><T x={q.why} /></p>
          <button className="btn btn-sm btn-ghost" style={{ marginTop: ".4rem" }} onClick={() => { const c = { ...ans }; delete c[i]; setAns(c); }}>לנסות שוב</button>
        </div>
      )}
    </div>
  );
}

function ExamQ({ e, k }) {
  const [seen, setSeen] = useStore(`ex:${e.id}`, false);
  const [open, setOpen] = useState(false);
  const [pdf, setPdf] = useState(null);
  return (
    <div className="card qcard">
      <div className="qhead">
        <span className="sec-badge sm">{k + 1}</span>
        <span className="chip chip-src"><Ico n="file" s={13} /> {e.src}</span>
        {e.pts && <span className="chip">{e.pts}</span>}
        {seen && <span className="chip okc">✓ פתרתי</span>}
      </div>
      <h3 className="h3">{e.title}</h3>
      <Blocks blocks={e.q} />
      {!open ? (
        <div className="exam-actions">
          <span className="muted" style={{ fontSize: ".9rem" }}>נסו לפתור על דף לפני שאתם מציצים.</span>
          <button className="btn btn-primary" onClick={() => setOpen(true)}><Ico n="eye" s={16} /> הצג פתרון והסבר</button>
        </div>
      ) : (
        <div className="solbox enter">
          <div className="kicker" style={{ color: "var(--ok)" }}>{e.official ? "הפתרון הרשמי, עם הסבר" : "פתרון מוצע (אין פתרון רשמי בקבצים)"}</div>
          <Blocks blocks={e.sol} />
          <div className="exam-actions">
            {e.pdf && <button className="btn btn-sm" onClick={() => setPdf([e.pdf, "המבחן המקורי"])}><Ico n="file" s={14} /> המבחן המקורי</button>}
            {e.pdf && e.official && <button className="btn btn-sm" onClick={() => setPdf([e.pdf.replace(".pdf", "-solution.pdf"), "הפתרון הרשמי"])}><Ico n="file" s={14} /> הפתרון הרשמי</button>}
            {pdf && <PdfModal src={pdf[0]} title={pdf[1]} onClose={() => setPdf(null)} />}
            <span style={{ flex: 1 }} />
            <button className={"btn " + (seen ? "btn-soft" : "btn-primary")} onClick={() => setSeen(!seen)}><Ico n="check" s={16} /> {seen ? "סומן כפתור" : "סמנו שפתרתם"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Lab({ L, onBack }) {
  useTick();
  const ex = examsOf(L.n);
  const [tab, setTab] = useStore(`labtab:${L.n}`, "home");
  const p = prog(L);
  const tabs = [["home", "סקירה"], ["mcq", `שאלות אמריקאיות · ${L.mcq.length}`], ...(ex.length ? [["exam", `שאלות ממבחנים · ${ex.length}`]] : [])];
  return (
    <div>
      <div className="stickybar glass">
        <div className="backbar" style={{ marginBottom: ".6rem" }}>
          <button className="btn btn-sm" onClick={onBack}><Ico n="back" s={16} /> חזרה למסך השבוע</button>
          <span className="sec-head-title">פתרון תרגילים</span>
          <Ring pct={p.labTot ? Math.round((100 * p.labDone) / p.labTot) : 0} size={40} sw={3.5} />
        </div>
        <div className="tabrow">{tabs.map(([k, t]) => <button key={k} className={"pillbtn" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{t}</button>)}</div>
      </div>
      <div className="enter" key={tab}>
        {tab === "home" && (
          <>
            <div className="card topic">
              <h2 className="h2" style={{ marginBottom: ".6rem" }}>איך לתרגל את השבוע הזה</h2>
              <p><T x={L.labIntro} /></p>
              <p className="muted">הסדר המומלץ: קודם <b>שאלות אמריקאיות</b> כדי לבדוק שהמושגים יושבים, ואחר כך <b>שאלות ממבחנים</b>, שנכתבות על דף ונבדקות מול הפתרון.</p>
            </div>
            <div className="grid-auto" style={{ marginTop: "1rem" }}>
              <button className="mp-card" onClick={() => setTab("mcq")}>
                <div className="mp-head"><span className="sec-badge sm">1</span><span className="mp-title">שאלות אמריקאיות</span></div>
                <span className="muted" style={{ fontSize: ".9rem" }}>בחירה מתוך 4, עם הסבר מיידי לכל תשובה</span>
                <div className="mp-parts"><i className={p.mcqDone >= L.mcq.length ? "full" : ""}><b style={{ width: `${(100 * p.mcqDone) / L.mcq.length}%` }} /></i></div>
                <span className="muted" style={{ fontSize: ".85rem" }}>{p.mcqDone} מתוך {L.mcq.length}</span>
              </button>
              {ex.length > 0 && (
                <button className="mp-card" onClick={() => setTab("exam")}>
                  <div className="mp-head"><span className="sec-badge sm">2</span><span className="mp-title">שאלות ממבחני עבר</span></div>
                  <span className="muted" style={{ fontSize: ".9rem" }}>שאלות פתוחות מ-2024, עם פתרון והסבר "למה"</span>
                  <div className="mp-parts"><i className={p.exDone >= ex.length ? "full" : ""}><b style={{ width: `${(100 * p.exDone) / ex.length}%` }} /></i></div>
                  <span className="muted" style={{ fontSize: ".85rem" }}>{p.exDone} מתוך {ex.length}</span>
                </button>
              )}
            </div>
          </>
        )}
        {tab === "mcq" && L.mcq.map((q, i) => <MCQ key={i} q={q} i={i} n={L.n} />)}
        {tab === "exam" && ex.map((e, k) => <ExamQ key={e.id} e={e} k={k} />)}
      </div>
    </div>
  );
}

// ---------- app ----------
function App() {
  const [route, setRoute] = useState(parseHash);
  const [theme, setTheme] = useStore("theme", window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { const f = () => { setRoute(parseHash()); setDrawer(false); window.scrollTo(0, 0); }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); }, [theme]);
  const L = route.view === "week" ? LECTURES.find((x) => x.n === route.n) || LECTURES[0] : null;
  const back = () => go({ view: "week", n: L.n, tab: "home" });
  const tut = L && TUTS[L.n];
  return (
    <div className="app">
      <div className="rail-slot"><Rail route={route} onPick={go} /></div>
      <main>
        <div className="topbar">
          <button className="btn btn-sm hamb" onClick={() => setDrawer(true)} aria-label="תפריט"><Ico n="menu" s={18} /></button>
          <span className="crumb">{L ? `הרצאה ${L.n}` : "המסלול שלי"}</span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="החלפת מצב תצוגה"><Ico n={theme === "dark" ? "sun" : "moon"} s={16} /></button>
        </div>
        {!L && <PathView />}
        {L && route.tab === "home" && <WeekHome L={L} />}
        {L && route.tab === "lecture" && <Pager key={"l" + L.n} items={L.topics} doneKey={`lec:${L.n}`} kind={`הרצאה ${L.n}`} L={L} pdf={L.pdf} onBack={back} />}
        {L && route.tab === "tutorial" && (tut ? <Pager key={"t" + L.n} items={tut.sections} doneKey={`tut:${L.n}`} kind={tut.short} L={{ file: tut.file }} pdf={null} onBack={back} /> : <WeekHome L={L} />)}
        {L && route.tab === "lab" && <Lab key={"x" + L.n} L={L} onBack={back} />}
      </main>
      {drawer && (
        <>
          <div className="drawer-back" onClick={() => setDrawer(false)} />
          <div className="drawer enter"><Rail route={route} onPick={(r) => { setDrawer(false); go(r); }} /></div>
        </>
      )}
    </div>
  );
}

class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (this.state.err) return <div className="card" style={{ padding: "2rem", maxWidth: 640, margin: "3rem auto" }}><h2>משהו השתבש בתצוגה</h2><p className="muted">ההתקדמות שלכם שמורה. נסו לרענן את הדף.</p><pre dir="ltr" className="mono" style={{ whiteSpace: "pre-wrap", fontSize: ".75rem" }}>{String(this.state.err && this.state.err.message)}</pre><button className="btn btn-primary" onClick={() => location.reload()}>רענון</button></div>;
    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(<Boundary><App /></Boundary>);
