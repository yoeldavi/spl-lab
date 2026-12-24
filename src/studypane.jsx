import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Ico } from "./rich.jsx";
import PAGES from "../assets/pages/manifest.json";
import { MENI } from "./data/meniIndex.js";

// ---------- page images (slides / exams), rendered from the original PDFs ----------
export const pagesName = (pdf) => (pdf || "").split("/").pop().replace(/\.pdf$/, "");
export const hasPages = (pdf) => !!PAGES[pagesName(pdf)];

export function PageImages({ pdf, active, scrollRef, onUser }) {
  const name = pagesName(pdf);
  const m = PAGES[name];
  if (!m) return null;
  const [a0, a1] = active || [0, -1];
  return (
    <div className="pv-scroll" ref={scrollRef} onWheel={onUser} onTouchStart={onUser} onPointerDown={onUser}>
      {Array.from({ length: m.n }, (_, i) => {
        const n = i + 1;
        return (
          <div key={n} data-page={n} className={"pv-page" + (n >= a0 && n <= a1 ? " on" : "")} style={{ aspectRatio: `${m.w} / ${m.h}` }}>
            <img src={`assets/pages/${name}/${String(n).padStart(2, "0")}.webp`} alt={`עמוד ${n}`} loading={n <= 3 ? "eager" : "lazy"} decoding="async" />
            <span className="pdfpno">{n}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Meni's notes ----------
const htmlCache = {};
function loadDoc(slug) {
  if (!htmlCache[slug]) htmlCache[slug] = fetch(`assets/meni/${slug}.html`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); });
  return htmlCache[slug];
}
export const meniTitle = (slug) => (MENI[slug] ? MENI[slug].title : slug);
const meniId = (ref) => { if (!ref) return null; const [d, a] = ref.split("#"); return `${d}--${a}`; };
const NOTE_URL = (slug) => slug.startsWith("ps") ? "https://bguspl.github.io/practical_sessions.html" : `https://bguspl.github.io/class_material/${slug}.html`;

export function MeniDocs({ docs, scrollRef, onUser, activeId, onReady }) {
  const [html, setHtml] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true; setHtml(null); setErr(false);
    Promise.all(docs.map(loadDoc)).then((hs) => { if (alive) setHtml(hs); }).catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [docs.join(",")]);
  useLayoutEffect(() => { if (html && onReady) onReady(); }, [html]);
  useEffect(() => {
    const box = scrollRef && scrollRef.current; if (!box || !html) return;
    box.querySelectorAll(".mn-on").forEach((e) => e.classList.remove("mn-on"));
    if (activeId) { const h = box.querySelector("#" + CSS.escape(activeId)); if (h) h.classList.add("mn-on"); }
  }, [activeId, html]);
  return (
    <div className="pv-scroll meni-scroll" ref={scrollRef} onWheel={onUser} onTouchStart={onUser} onPointerDown={onUser}>
      {err && <div className="wstat badline" dir="rtl">לא הצלחתי לטעון את הסיכום. נסו לרענן.</div>}
      {!err && !html && <div className="muted" style={{ padding: "1rem" }} dir="rtl">טוען את הסיכום של מני…</div>}
      {html && docs.map((d, k) => (
        <section key={d} className="meni" dir="ltr">
          <div className="meni-doc-head"><span>{MENI[d] ? MENI[d].title : d}</span><a href={NOTE_URL(d)} target="_blank" rel="noopener" title="באתר הקורס"><Ico n="ext" s={13} /></a></div>
          <div dangerouslySetInnerHTML={{ __html: html[k] }} />
        </section>
      ))}
    </div>
  );
}

// ---------- the synced study pane ----------
// cfg: { pdf, file, docs, map: [{p, m}] | null }
// syncRef.current(idx, progress) is called by the pager on every scroll / topic change
const offsetIn = (box, el) => el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;

export function StudyPane({ cfg, idx, syncRef, mode, setMode, linked, setLinked, onClose }) {
  const slides = useRef(null), notes = useRef(null);
  const manual = useRef({ s: false, n: false });
  const [manualUI, setManualUI] = useState({ s: false, n: false });
  const last = useRef({ idx: -1, p: 0 });
  const map = cfg.map;
  const hasSlides = cfg.pdf && hasPages(cfg.pdf);
  const hasNotes = cfg.docs && cfg.docs.length > 0;
  const show = { s: hasSlides && (mode !== "n" || !hasNotes), n: hasNotes && (mode !== "s" || !hasSlides) };

  const targets = useCallback((i) => {
    if (!map || !map[i]) return null;
    const cur = map[i], nxt = map[i + 1];
    const res = {};
    const sb = slides.current;
    if (sb) {
      const pageTop = (p) => { const el = sb.querySelector(`[data-page="${p}"]`); return el ? offsetIn(sb, el) - 8 : 0; };
      const a = pageTop(cur.p);
      const b = nxt ? pageTop(nxt.p) : Math.max(a, sb.scrollHeight - sb.clientHeight);
      res.s = [a, Math.max(a, b - sb.clientHeight * 0.35)];
    }
    const nb = notes.current;
    if (nb) {
      const find = (ref) => { const id = meniId(ref); const el = id && nb.querySelector("#" + CSS.escape(id)); return el ? offsetIn(nb, el) - 44 : null; };
      // a topic without a notes section keeps the previous one
      let k = i, a = null;
      while (k >= 0 && a == null) { a = find(map[k].m); k--; }
      let b = null; for (let j = i + 1; j < map.length && b == null; j++) { const v = find(map[j].m); if (v != null && v > (a ?? -1)) b = v; }
      if (a != null) res.n = [a, b != null ? Math.max(a, b - nb.clientHeight * 0.35) : a];
    }
    return res;
  }, [map]);

  const apply = useCallback((i, prog, smooth) => {
    const t = targets(i); if (!t) return;
    const go = (box, key, r) => {
      if (!box || !r || manual.current[key]) return;
      const y = r[0] + (r[1] - r[0]) * prog;
      if (smooth) box.scrollTo({ top: y, behavior: "smooth" }); else box.scrollTop = y;
    };
    go(slides.current, "s", t.s); go(notes.current, "n", t.n);
  }, [targets]);

  useEffect(() => {
    syncRef.current = (i, prog) => {
      const changed = i !== last.current.idx;
      if (changed) { manual.current = { s: false, n: false }; setManualUI({ s: false, n: false }); }
      last.current = { idx: i, p: prog };
      if (linked) apply(i, changed ? 0 : prog, changed);
    };
    return () => { syncRef.current = null; };
  }, [apply, linked]);

  // re-sync after layout changes (mode switch, notes loaded, resize)
  const resync = useCallback(() => { if (linked) requestAnimationFrame(() => apply(last.current.idx < 0 ? idx : last.current.idx, last.current.p, false)); }, [apply, linked, idx]);
  useEffect(() => { last.current.idx = -1; if (syncRef.current) syncRef.current(idx, 0); }, [idx]);
  useEffect(resync, [mode, linked]);
  useEffect(() => { const f = () => resync(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, [resync]);

  const userS = () => { if (!manual.current.s) { manual.current.s = true; setManualUI((m) => ({ ...m, s: true })); } };
  const userN = () => { if (!manual.current.n) { manual.current.n = true; setManualUI((m) => ({ ...m, n: true })); } };
  const back = (key) => { manual.current[key] = false; setManualUI((m) => ({ ...m, [key]: false })); apply(last.current.idx < 0 ? idx : last.current.idx, last.current.p, true); };

  const cur = map && map[idx];
  const nxt = map && map[idx + 1];
  const pageRange = cur ? [cur.p, nxt ? Math.max(cur.p, nxt.p - (nxt.p > cur.p ? 1 : 0)) : cur.p] : null;

  return (
    <aside className="studypane">
      <div className="pdfhead sp-head">
        {hasSlides && hasNotes && (
          <div className="seg3" role="tablist">
            {[["s", "מצגת"], ["b", "שניהם"], ["n", "מני נוטס"]].map(([k, t]) => <button key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{t}</button>)}
          </div>
        )}
        {!(hasSlides && hasNotes) && <span className="kicker">{hasSlides ? "מצגת ההרצאה" : "החומר של מני"}</span>}
        <span style={{ flex: 1 }} />
        {map && <button className={"btn btn-sm" + (linked ? " btn-soft" : "")} onClick={() => setLinked(!linked)} title="גלילה מסונכרנת עם ההסבר"><Ico n="link" s={14} /> {linked ? "מסונכרן" : "לא מסונכרן"}</button>}
        {hasSlides && <a className="btn btn-sm" href={cfg.pdf} target="_blank" rel="noopener" title="ה-PDF המקורי"><Ico n="file" s={14} /> PDF</a>}
        {onClose && <button className="btn btn-sm sp-close" onClick={onClose} aria-label="סגירה"><Ico n="x" s={15} /></button>}
      </div>
      <div className={"sp-body" + (show.s && show.n ? " both" : "")}>
        {show.s && (
          <div className="sp-pane">
            <div className="sp-label"><Ico n="file" s={13} /> <bdi>{cfg.file}</bdi>{cur && <span className="sp-where">עמ׳ <bdi dir="ltr">{pageRange[0]}{pageRange[1] > pageRange[0] ? `–${pageRange[1]}` : ""}</bdi></span>}</div>
            <PageImages pdf={cfg.pdf} active={pageRange} scrollRef={slides} onUser={userS} />
            {linked && map && manualUI.s && <button className="sp-resync" onClick={() => back("s")}><Ico n="link" s={13} /> חזרה למקום הנושא</button>}
          </div>
        )}
        {show.n && (
          <div className="sp-pane">
            <div className="sp-label"><Ico n="book" s={13} /> הסיכום של מני <span className="sp-where" dir="ltr">bguspl</span></div>
            <MeniDocs docs={cfg.docs} scrollRef={notes} onUser={userN} activeId={cur ? meniId(cur.m) : null} onReady={resync} />
            {linked && map && manualUI.n && <button className="sp-resync" onClick={() => back("n")}><Ico n="link" s={13} /> חזרה למקום הנושא</button>}
          </div>
        )}
      </div>
    </aside>
  );
}

// Full-screen viewer for exam PDFs (page images)
export function PagesModal({ src, title, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="pdfmodal-back" onClick={onClose}>
      <div className="pdfmodal" onClick={(e) => e.stopPropagation()}>
        <div className="pdfhead">
          <span style={{ fontWeight: 600 }}>{title}</span>
          <span style={{ flex: 1 }} />
          <a className="btn btn-sm" href={src} target="_blank" rel="noopener"><Ico n="ext" s={14} /> PDF מקורי</a>
          <button className="btn btn-sm" onClick={onClose} aria-label="סגירה"><Ico n="x" s={16} /></button>
        </div>
        <div style={{ height: "calc(100vh - 140px)", display: "flex" }}><PageImages pdf={src} /></div>
      </div>
    </div>
  );
}
