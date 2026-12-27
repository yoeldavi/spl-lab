// AI private tutor (Gemini). The key lives only in this browser's localStorage.
import React, { useEffect, useRef, useState } from "react";
import { Ico } from "./rich.jsx";
import { getCtx, subscribeCtx } from "./ctx.js";

const API = "https://generativelanguage.googleapis.com/v1beta";
const KEY_URL = "https://aistudio.google.com/apikey";
const LS = "splLab:v1:tutor:";
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => { try { if (v == null) localStorage.removeItem(LS + k); else localStorage.setItem(LS + k, JSON.stringify(v)); } catch {} },
};

// fast + stable first. The live model list decides what is really available for this key.
const PREFER = ["gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.7-flash", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];

class ApiErr extends Error { constructor(msg, status) { super(msg); this.status = status; } }

async function call(path, key, body, signal) {
  let r;
  try {
    r = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: { "x-goog-api-key": key, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiErr("network", 0);
  }
  if (!r.ok) {
    let m = ""; try { const j = await r.json(); m = (j.error && j.error.message) || ""; } catch {}
    throw new ApiErr(m || r.statusText, r.status);
  }
  return r;
}

function errText(e) {
  if (!e) return "";
  if (e.status === 0) return "אין חיבור לשרת של Gemini. אם האתר פתוח בתוך Claude (ארטיפקט), הדפדפן חוסם שם פניות לשרתים חיצוניים. פתחו את האתר מ-GitHub Pages או מהמחשב והמורה יעבוד.";
  if (e.status === 400 && /api key/i.test(e.message)) return "המפתח לא תקין. העתיקו אותו שוב מ-Google AI Studio (בלי רווחים).";
  if (e.status === 400) return "Gemini דחה את הבקשה: " + e.message;
  if (e.status === 401 || e.status === 403) return "המפתח לא מורשה. ודאו שהעתקתם מפתח של Gemini API מ-AI Studio.";
  if (e.status === 404) return "המודל לא זמין למפתח הזה.";
  if (e.status === 429) return "הגעתם למגבלת הבקשות של המפתח החינמי. חכו דקה ונסו שוב.";
  if (e.status >= 500) return "השרת של Gemini עמוס כרגע. נסו שוב בעוד רגע.";
  return "שגיאה: " + (e.message || e.status);
}

// find a working model for this key: list → filter → test with a tiny request
async function connect(key, onStep) {
  onStep("בודק את המפתח...");
  const r = await call("/models?pageSize=200", key);
  const j = await r.json();
  const ok = (j.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""));
  const flash = ok.filter((n) => /flash/.test(n) && !/image|tts|live|audio|embed|transcribe|robotics|omni|thinking|exp/.test(n));
  const order = [...PREFER.filter((n) => ok.includes(n)), ...flash.filter((n) => !PREFER.includes(n) && !/preview/.test(n)), ...flash.filter((n) => /preview/.test(n))];
  if (!order.length) throw new ApiErr("no flash model", 404);
  let last;
  for (const m of order.slice(0, 5)) {
    onStep(`מנסה את ${m}...`);
    try {
      const t = await call(`/models/${m}:generateContent`, key, { contents: [{ role: "user", parts: [{ text: "Reply with the single word: OK" }] }] });
      const tj = await t.json();
      if (textOf(tj)) return { model: m, models: order };
    } catch (e) { last = e; if (e.status === 400 && /api key/i.test(e.message)) throw e; }
  }
  throw last || new ApiErr("no model answered", 404);
}

const textOf = (j) => ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map((p) => (p.thought ? "" : p.text || "")).join("");

// ---- page text (lazy, same-origin) ----
let PT = null;
const pageText = () => PT || (PT = fetch("assets/pagetext.json").then((r) => r.json()).catch(() => ({})));

async function buildContext(route, L) {
  const c = getCtx();
  const pt = await pageText();
  const lines = [];
  if (L) {
    lines.push(`הסטודנט נמצא בהרצאה ${L.n}: "${L.title}".`);
    lines.push(`נושאי ההרצאה: ${L.topics.map((t, i) => `${i + 1}. ${t.t}`).join(" | ")}`);
    const tabName = { home: "מסך השבוע", lecture: "לשונית ההרצאה", tutorial: "לשונית התרגול", lab: "זירת התרגול והמבחנים" }[route.tab] || route.tab;
    lines.push(`לשונית פתוחה: ${tabName}.`);
  } else if (route.view === "archive") lines.push("הסטודנט נמצא בארכיון המבחנים.");
  else lines.push("הסטודנט נמצא במסך הראשי (המסלול של הקורס).");
  if (c.topic) {
    lines.push(`\nהנושא שהוא לומד עכשיו: נושא ${c.topicNo} מתוך ${c.topicCount}: "${c.topic}".`);
    if (c.topicText) lines.push(`ההסבר באתר לנושא הזה:\n"""\n${c.topicText}\n"""`);
  }
  const page = (name, n) => (pt[name] && pt[name][n - 1]) || "";
  if (c.doc === "slides" && c.docName) {
    const n = c.docPage || c.slideStart;
    if (n) lines.push(`\nבצד המסך פתוחה מצגת הסיכום של הרצאה ${c.lecture}, בעמוד ${n}. הטקסט בעמוד:\n"""\n${page(c.docName, n)}\n"""`);
  } else if (c.doc === "meni") {
    const n = c.docPage || c.meniStart;
    if (n) lines.push(`\nבצד המסך פתוח הסיכום של מני אדלר ("מני נוטס", מסמך אחד לכל הקורס), בעמוד ${n}. הטקסט (חילוץ אוטומטי מ-PDF, הסדר בעברית עלול להשתבש):\n"""\n${page("meni-notes", n)}\n${page("meni-notes", n + 1).slice(0, 1500)}\n"""`);
  }
  return lines.join("\n");
}

const SYSTEM = `אתה מורה פרטי סבלני ומעולה לקורס "תכנות מערכות" (SPL, Systems Programming) באוניברסיטת בן-גוריון. המרצה הוא גיל איינציגר.
הקורס: C++ (זיכרון, מחסנית וערימה, מצביעים ורפרנסים, Rule of 3/5, ירושה ו-v-table), Java concurrency (threads, synchronized, wait/notify, אטומיות, liveness), תקשורת (sockets, TCP/UDP, Thread-per-client, Reactor) ובסיסי נתונים (SQL, Python sqlite3, DAO/DTO).
כללים:
- ענה תמיד בעברית טבעית וברורה. מונחים טכניים ושמות קוד השאר באנגלית.
- קודם תשובה ישירה וקצרה, אחר כך הסבר. העדף דוגמאות קוד קצרות ב-\`\`\`cpp / \`\`\`java / \`\`\`python.
- היצמד להקשר: הסטודנט שואל על מה שמופיע לו עכשיו על המסך (מצורף בהודעה). "העמוד הזה" / "השקף הזה" / "פה" מתייחסים לעמוד המצורף.
- כשזה עוזר, קשר לשאלות מבחן טיפוסיות בקורס ולמלכודות נפוצות.
- אם אינך בטוח, אמור זאת. אל תמציא פרטים על הקורס.`;

// ---- tiny markdown → React (code blocks, inline code, bold, lists, headings) ----
function inline(t, kp) {
  const parts = []; let k = 0;
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g; let last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) parts.push(t.slice(last, m.index));
    const x = m[0];
    parts.push(x[0] === "`" ? <code key={kp + k++} dir="ltr">{x.slice(1, -1)}</code> : <b key={kp + k++}>{x.slice(2, -2)}</b>);
    last = m.index + x.length;
  }
  if (last < t.length) parts.push(t.slice(last));
  return parts;
}
function Md({ text }) {
  const out = []; const chunks = text.split(/```/);
  chunks.forEach((ch, i) => {
    if (i % 2) {
      const nl = ch.indexOf("\n"); const lang = nl > -1 ? ch.slice(0, nl).trim() : ""; const code = nl > -1 ? ch.slice(nl + 1) : ch;
      out.push(<pre key={"c" + i} className="tt-code" dir="ltr"><span className="tt-lang">{lang}</span><code>{code.replace(/\n$/, "")}</code></pre>);
      return;
    }
    let list = null;
    const flush = () => { if (list) { out.push(list.o ? <ol key={"l" + i + out.length}>{list.items}</ol> : <ul key={"l" + i + out.length}>{list.items}</ul>); list = null; } };
    ch.split("\n").forEach((ln, j) => {
      const key = i + "-" + j;
      const li = ln.match(/^\s*([-*•]|\d+[.)])\s+(.*)/);
      if (li) { const o = /\d/.test(li[1]); if (!list || list.o !== o) { flush(); list = { o, items: [] }; } list.items.push(<li key={key}>{inline(li[2], key)}</li>); return; }
      flush();
      const h = ln.match(/^#{1,4}\s+(.*)/);
      if (h) out.push(<p key={key} className="tt-h">{inline(h[1], key)}</p>);
      else if (ln.trim()) out.push(<p key={key}>{inline(ln, key)}</p>);
    });
    flush();
  });
  return <>{out}</>;
}

const SUGGEST = ["תסביר לי את העמוד שפתוח לי עכשיו", "תן לי דוגמת קוד קצרה לנושא הזה", "מה המלכודת הכי נפוצה פה במבחן?", "תשאל אותי שאלה לבדוק שהבנתי"];

export function Tutor({ route, L }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState(() => ls.get("key", ""));
  const [model, setModel] = useState(() => ls.get("model", ""));
  const [models, setModels] = useState(() => ls.get("models", []));
  const [msgs, setMsgs] = useState(() => ls.get("chat", []));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [setup, setSetup] = useState(false);
  const [draftKey, setDraftKey] = useState("");
  const [step, setStep] = useState("");
  const [, force] = useState(0);
  const abort = useRef(null);
  const end = useRef(null);
  const ta = useRef(null);
  const connected = !!(key && model);

  useEffect(() => subscribeCtx(() => force((x) => x + 1)), []);
  useEffect(() => { ls.set("chat", msgs.slice(-40)); }, [msgs]);
  useEffect(() => { if (end.current) end.current.scrollIntoView({ block: "end" }); }, [msgs, busy, open]);
  useEffect(() => { if (open && connected && ta.current) ta.current.focus(); }, [open, connected]);

  const c = getCtx();
  const where = L ? `הרצאה ${L.n}` + (c.topic ? ` · ${c.topic}` : "") + (c.doc === "slides" && (c.docPage || c.slideStart) ? ` · מצגת עמ׳ ${c.docPage || c.slideStart}` : c.doc === "meni" && (c.docPage || c.meniStart) ? ` · מני נוטס עמ׳ ${c.docPage || c.meniStart}` : "") : route.view === "archive" ? "ארכיון מבחנים" : "המסלול שלי";

  const doConnect = async () => {
    const k = draftKey.trim().replace(/\s+/g, "");
    if (!k) { setErr("הדביקו את המפתח בתיבה."); return; }
    setErr(""); setBusy(true);
    try {
      const r = await connect(k, setStep);
      ls.set("key", k); ls.set("model", r.model); ls.set("models", r.models);
      setKey(k); setModel(r.model); setModels(r.models); setDraftKey(""); setSetup(false);
    } catch (e) { setErr(errText(e)); }
    setBusy(false); setStep("");
  };
  const disconnect = () => { ls.set("key", null); ls.set("model", null); setKey(""); setModel(""); setSetup(false); };
  const pickModel = (m) => { setModel(m); ls.set("model", m); };

  const send = async (q) => {
    const text = (q || input).trim();
    if (!text || busy) return;
    setInput(""); setErr("");
    const hist = [...msgs, { r: "u", t: text, where }];
    setMsgs([...hist, { r: "m", t: "" }]);
    setBusy(true);
    const ac = new AbortController(); abort.current = ac;
    try {
      const ctx = await buildContext(route, L);
      const contents = hist.slice(-12).map((m, i, a) => ({
        role: m.r === "u" ? "user" : "model",
        parts: [{ text: i === a.length - 1 ? `[מה מופיע לסטודנט על המסך עכשיו]\n${ctx}\n\n[השאלה]\n${m.t}` : m.t }],
      }));
      const body = { systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { temperature: 0.5, maxOutputTokens: 4096 } };
      const r = await call(`/models/${model}:streamGenerateContent?alt=sse`, key, body, ac.signal);
      const rd = r.body.getReader(); const dec = new TextDecoder(); let buf = "", acc = "";
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf("\n")) > -1) {
          const ln = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!ln.startsWith("data:")) continue;
          try { acc += textOf(JSON.parse(ln.slice(5))); } catch {}
          setMsgs([...hist, { r: "m", t: acc }]);
        }
      }
      if (!acc) setMsgs([...hist, { r: "m", t: "(לא התקבלה תשובה. נסו לנסח שוב.)", e: true }]);
    } catch (e) {
      if (e.name === "AbortError") setMsgs((m) => m);
      else { setMsgs(hist); setInput(text); setErr(errText(e)); }
    }
    setBusy(false); abort.current = null;
  };

  return (
    <>
      {!open && (
        <button className="fab tt-fab" onClick={() => setOpen(true)} aria-label="מורה פרטי">
          <Ico n="spark" s={20} /> <span>מורה פרטי</span>
        </button>
      )}
      {open && (
        <div className="tutor glass tt" role="dialog" aria-label="מורה פרטי">
          <div className="tt-head">
            <span className="tt-av"><Ico n="spark" s={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tt-title">מורה פרטי</div>
              <div className="tt-where" title={where}>{connected ? where : "לא מחובר"}</div>
            </div>
            {connected && <button className="btn btn-sm" onClick={() => setSetup(!setup)} title="הגדרות"><Ico n="gear" s={15} /></button>}
            {connected && msgs.length > 0 && <button className="btn btn-sm" onClick={() => { if (abort.current) abort.current.abort(); setMsgs([]); }} title="שיחה חדשה"><Ico n="trash" s={15} /></button>}
            <button className="btn btn-sm" onClick={() => setOpen(false)} aria-label="סגירה"><Ico n="x" s={15} /></button>
          </div>

          {(!connected || setup) ? (
            <div className="tt-setup">
              {connected ? (
                <>
                  <p className="tt-ok"><Ico n="check" s={16} /> Gemini מחובר</p>
                  <label className="tt-lbl">מודל</label>
                  <select className="tt-input" value={model} onChange={(e) => pickModel(e.target.value)} dir="ltr">
                    {(models.length ? models : [model]).map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <p className="muted tt-small">המפתח שמור רק בדפדפן הזה, ונשלח רק לשרת של Google.</p>
                  <div className="tt-row"><button className="btn" onClick={() => setSetup(false)}>חזרה לשיחה</button><span style={{ flex: 1 }} /><button className="btn" onClick={disconnect}>ניתוק המפתח</button></div>
                </>
              ) : (
                <>
                  <h3 className="tt-h3">חיבור ג'מיני</h3>
                  <ol className="tt-steps">
                    <li>
                      <a className="btn btn-primary" href={KEY_URL} target="_blank" rel="noopener noreferrer"><Ico n="key" s={16} /> חיבור ג'מיני: יצירת מפתח <Ico n="ext" s={14} /></a>
                      <div className="muted tt-small">נפתח Google AI Studio. לוחצים Create API key ומעתיקים את המפתח.</div>
                    </li>
                    <li>
                      <label className="tt-lbl" htmlFor="tt-key">הדביקו כאן את המפתח</label>
                      <input id="tt-key" className="tt-input" type="password" dir="ltr" autoComplete="off" spellCheck={false} placeholder="AIza..." value={draftKey} onChange={(e) => setDraftKey(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") doConnect(); }} />
                    </li>
                    <li><button className="btn btn-primary" onClick={doConnect} disabled={busy}>{busy ? (step || "מתחבר...") : "חיבור"}</button></li>
                  </ol>
                  <p className="muted tt-small">מתחברים פעם אחת. האתר בודק שהמפתח עובד, בוחר מודל Flash מהיר, ושומר את המפתח רק בדפדפן הזה.</p>
                </>
              )}
              {err && <div className="tt-err"><Ico n="alert" s={15} /> {err}</div>}
            </div>
          ) : (
            <>
              <div className="tt-body">
                {msgs.length === 0 && (
                  <div className="tt-empty">
                    <p>שלום! אני רואה איפה אתם באתר ומה פתוח לכם במצגת או במני נוטס. אפשר לשאול כל דבר.</p>
                    <div className="tt-sugs">{SUGGEST.map((s) => <button key={s} className="chip tt-sug" onClick={() => send(s)}>{s}</button>)}</div>
                  </div>
                )}
                {msgs.map((m, i) => (
                  <div key={i} className={"tt-msg " + (m.r === "u" ? "me" : "ai") + (m.e ? " err" : "")}>
                    {m.r === "u" ? <><div className="tt-ctx">{m.where}</div><p>{m.t}</p></> : m.t ? <Md text={m.t} /> : <span className="tt-typing"><i /><i /><i /></span>}
                  </div>
                ))}
                {err && <div className="tt-err"><Ico n="alert" s={15} /> {err}</div>}
                <div ref={end} />
              </div>
              <div className="tt-foot">
                <textarea ref={ta} className="tt-input tt-ta" rows={2} placeholder="שאלו את המורה..." value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
                {busy ? <button className="btn tt-send" onClick={() => abort.current && abort.current.abort()} title="עצירה"><Ico n="x" s={18} /></button>
                  : <button className="btn btn-primary tt-send" onClick={() => send()} disabled={!input.trim()} title="שליחה"><Ico n="send" s={18} /></button>}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
