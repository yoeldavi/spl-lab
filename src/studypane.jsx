import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Ico } from "./rich.jsx";
import PAGES from "../assets/pages/manifest.json";
import { MENI } from "./data/meniIndex.js";
import { setCtx } from "./ctx.js";

// ---------- page images (slides / exams), rendered from the original PDFs ----------
export const pagesName = (pdf) => (pdf || "").split("/").pop().replace(/\.pdf$/, "");
export const hasPages = (pdf) => !!PAGES[pagesName(pdf)];

export const pageFile = (name, n) => `assets/pages/${name}/${String(n).padStart((PAGES[name] && PAGES[name].pad) || 2, "0")}.webp`;

export function PageImages({ pdf, active, scrollRef, onUser, onScroll }) {
  const name = pagesName(pdf);
  const m = PAGES[name];
  if (!m) return null;
  const [a0, a1] = active || [0, -1];
  return (
    <div className="pv-scroll" ref={scrollRef} onWheel={onUser} onTouchStart={onUser} onPointerDown={onUser} onScroll={onScroll}>
      {Array.from({ length: m.n }, (_, i) => {
        const n = i + 1;
        return (
          <div key={n} data-page={n} className={"pv-page" + (n >= a0 && n <= a1 ? " on" : "")} style={{ aspectRatio: `${m.w} / ${m.h}` }}>
            <img src={pageFile(name, n)} alt={`עמוד ${n}`} loading={n <= 3 ? "eager" : "lazy"} decoding="async" />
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
// cfg: { pdf, file, meni, map: [{p, mn:[page, frac]}] | null, docs }  (docs = English notes, used when there is no meni/pdf)
// syncRef.current(idx, progress) is called by the pager on every scroll / topic change
const offsetIn = (box, el) => el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
const pageEl = (box, p) => box && box.querySelector(`[data-page="${p}"]`);

export function StudyPane({ cfg, idx, syncRef, mode, setMode, linked, setLinked, onClose, full, setFull, onResize }) {
  const box = useRef(null);
  const manual = useRef(false);
  const [manualUI, setManualUI] = useState(false);
  const last = useRef({ idx: -1, p: 0 });
  const map = cfg.map;
  const hasSlides = !!(cfg.pdf && hasPages(cfg.pdf));
  const hasMeni = !!(cfg.meni && hasPages(cfg.meni));
  const docMode = hasSlides || hasMeni ? (mode === "n" && hasMeni) || !hasSlides ? "n" : "s" : "d";
  const curPdf = docMode === "n" ? cfg.meni : cfg.pdf;

  // where a topic starts in the current document (scrollTop value)
  const posOf = useCallback((i) => {
    const b = box.current; const t = map && map[i]; if (!b || !t) return null;
    if (docMode === "s") { const el = pageEl(b, t.p); return el ? offsetIn(b, el) - 8 : null; }
    if (docMode === "n" && t.mn) { const el = pageEl(b, t.mn[0]); return el ? offsetIn(b, el) + el.offsetHeight * t.mn[1] - 18 : null; }
    return null;
  }, [map, docMode]);

  const apply = useCallback((i, prog, smooth) => {
    const b = box.current; if (!b || manual.current) return;
    const a = posOf(i); if (a == null) return;
    let z = a;
    for (let j = i + 1; map && j < map.length; j++) { const v = posOf(j); if (v != null && v > a + 4) { z = v; break; } }
    if (z === a && map && i === map.length - 1) z = Math.max(a, b.scrollHeight - b.clientHeight);
    const end = Math.max(a, z - b.clientHeight * 0.4);
    const y = a + (end - a) * prog;
    if (smooth) b.scrollTo({ top: y, behavior: "smooth" }); else b.scrollTop = y;
  }, [posOf, map]);

  useEffect(() => {
    syncRef.current = (i, prog) => {
      const changed = i !== last.current.idx;
      if (changed) { manual.current = false; setManualUI(false); }
      last.current = { idx: i, p: prog };
      if (linked) apply(i, changed ? 0 : prog, changed);
    };
    return () => { syncRef.current = null; };
  }, [apply, linked]);

  const resync = useCallback(() => { if (linked) requestAnimationFrame(() => apply(last.current.idx < 0 ? idx : last.current.idx, last.current.p, false)); }, [apply, linked, idx]);
  useEffect(() => { last.current.idx = -1; if (syncRef.current) syncRef.current(idx, 0); }, [idx]);
  useEffect(() => { manual.current = false; setManualUI(false); resync(); }, [docMode, linked, full]);
  useEffect(() => { const f = () => resync(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, [resync]);

  // tell the tutor which page is on screen
  const report = useCallback(() => {
    const b = box.current; if (!b || docMode === "d") return;
    const mid = b.scrollTop + b.clientHeight * 0.3;
    let page = 1;
    b.querySelectorAll("[data-page]").forEach((el) => { if (el.offsetTop <= mid) page = +el.dataset.page; });
    setCtx({ doc: docMode === "n" ? "meni" : "slides", docName: pagesName(curPdf), docPage: page });
  }, [docMode, curPdf]);
  const repT = useRef(0);
  const onScroll = () => { clearTimeout(repT.current); repT.current = setTimeout(report, 150); };
  useEffect(() => { setTimeout(report, 400); }, [docMode, idx]);

  const onUser = () => { if (!manual.current) { manual.current = true; setManualUI(true); } };
  const back = () => { manual.current = false; setManualUI(false); apply(last.current.idx < 0 ? idx : last.current.idx, last.current.p, true); };

  // resize by dragging the inner edge
  const drag = (e) => {
    if (!onResize || full) return;
    e.preventDefault();
    const pane = e.currentTarget.parentElement;
    const left = pane.getBoundingClientRect().left;
    const mv = (ev) => onResize(Math.round((ev.touches ? ev.touches[0].clientX : ev.clientX) - left));
    const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); document.body.classList.remove("resizing"); resync(); };
    document.body.classList.add("resizing");
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };

  const cur = map && map[idx];
  const nxt = map && map[idx + 1];
  const pageRange = cur ? [cur.p, nxt ? Math.max(cur.p, nxt.p - (nxt.p > cur.p ? 1 : 0)) : cur.p] : null;
  const meniRange = cur && cur.mn ? [cur.mn[0], nxt && nxt.mn && nxt.mn[0] > cur.mn[0] ? nxt.mn[0] : cur.mn[0]] : null;

  return (
    <aside className={"studypane" + (full ? " sp-full" : "")}>
      {onResize && !full && <div className="sp-grip" onPointerDown={drag} title="גררו כדי לשנות רוחב" />}
      <div className="pdfhead sp-head">
        {hasSlides && hasMeni ? (
          <div className="seg3" role="tablist">
            <button className={docMode === "s" ? "on" : ""} onClick={() => setMode("s")}><Ico n="file" s={14} /> מצגת הסיכום</button>
            <button className={docMode === "n" ? "on" : ""} onClick={() => setMode("n")}><Ico n="book" s={14} /> מני נוטס</button>
          </div>
        ) : <span className="kicker">{docMode === "s" ? "מצגת" : docMode === "n" ? "מני נוטס" : "החומר של מני (אתר הקורס)"}</span>}
        <span style={{ flex: 1 }} />
        {map && <button className={"btn btn-sm" + (linked ? " btn-soft" : "")} onClick={() => setLinked(!linked)} title="גלילה מסונכרנת עם ההסבר"><Ico n="link" s={14} /> {linked ? "מסונכרן" : "לא מסונכרן"}</button>}
        {docMode !== "d" && <a className="btn btn-sm" href={curPdf} target="_blank" rel="noopener" title="ה-PDF המקורי"><Ico n="ext" s={14} /></a>}
        {setFull && <button className="btn btn-sm" onClick={() => setFull(!full)} title={full ? "הקטנה" : "מסך מלא"}><Ico n={full ? "min" : "max"} s={15} /></button>}
        {onClose && <button className="btn btn-sm sp-close" onClick={onClose} aria-label="סגירה"><Ico n="x" s={15} /></button>}
      </div>
      <div className="sp-body">
        <div className="sp-pane">
          {docMode !== "d" && (
            <div className="sp-label">
              <Ico n={docMode === "n" ? "book" : "file"} s={13} /> <bdi>{docMode === "n" ? "מני אדלר · תכנות מערכות" : cfg.file}</bdi>
              {docMode === "s" && pageRange && <span className="sp-where">עמ׳ <bdi dir="ltr">{pageRange[0]}{pageRange[1] > pageRange[0] ? `–${pageRange[1]}` : ""}</bdi></span>}
              {docMode === "n" && meniRange && <span className="sp-where">עמ׳ <bdi dir="ltr">{meniRange[0]}{meniRange[1] > meniRange[0] ? `–${meniRange[1]}` : ""}</bdi></span>}
            </div>
          )}
          {docMode === "s" && <PageImages key="s" pdf={cfg.pdf} active={pageRange} scrollRef={box} onUser={onUser} onScroll={onScroll} />}
          {docMode === "n" && <PageImages key="n" pdf={cfg.meni} active={meniRange} scrollRef={box} onUser={onUser} onScroll={onScroll} />}
          {docMode === "d" && <MeniDocs docs={cfg.docs} scrollRef={box} />}
          {linked && map && manualUI && <button className="sp-resync" onClick={back}><Ico n="link" s={13} /> חזרה למקום הנושא</button>}
        </div>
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
