import React, { useEffect, useRef, useState } from "react";
import { Ico } from "./rich.jsx";

// pdf.js is shipped with the site (vendor/), loaded on first use.
// The worker script is loaded as a plain <script>, so pdf.js runs it on the main thread
// (no Worker needed, works inside sandboxed frames).
let libPromise = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = () => rej(new Error("load failed: " + src));
    document.head.appendChild(s);
  });
}
function loadPdfJs() {
  if (!libPromise) {
    libPromise = loadScript("vendor/pdf.min.js")
      .then(() => loadScript("vendor/pdf.worker.min.js"))
      .then(() => window.pdfjsLib);
  }
  return libPromise;
}
const isFile = () => location.protocol === "file:";

function Page({ doc, n, width }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(n <= 2);
  useEffect(() => {
    if (vis) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVis(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [vis]);
  useEffect(() => {
    if (!vis || !width) return;
    let task, cancelled = false;
    doc.getPage(n).then((page) => {
      if (cancelled) return;
      const v0 = page.getViewport({ scale: 1 });
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
      const vp = page.getViewport({ scale: (width / v0.width) * dpr });
      const c = ref.current;
      c.width = vp.width; c.height = vp.height;
      c.style.width = width + "px"; c.style.height = vp.height / dpr + "px";
      task = page.render({ canvasContext: c.getContext("2d"), viewport: vp });
      task.promise.catch(() => {});
    });
    return () => { cancelled = true; if (task) task.cancel(); };
  }, [vis, width, doc, n]);
  return (
    <div className="pdfpage">
      <canvas ref={ref} style={{ width: width || "100%", aspectRatio: vis ? undefined : "4 / 3" }} />
      <span className="pdfpno">{n}</span>
    </div>
  );
}

export function PdfView({ src, height }) {
  const box = useRef(null);
  const [doc, setDoc] = useState(null);
  const [err, setErr] = useState(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (isFile()) return;
    let alive = true, d = null;
    setDoc(null); setErr(null);
    loadPdfJs()
      .then((lib) => lib.getDocument({ url: src, isEvalSupported: false, standardFontDataUrl: "vendor/standard_fonts/" }).promise)
      .then((x) => { d = x; if (alive) setDoc(x); else x.destroy(); })
      .catch((e) => alive && setErr(String(e && e.message || e)));
    return () => { alive = false; if (d) d.destroy(); };
  }, [src]);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(200, el.clientWidth - 16)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (isFile()) return <iframe title="PDF" src={src} className="pdfframe" style={{ height }} />;
  return (
    <div ref={box} className="pdfscroll" style={{ height }}>
      {err && <div className="wstat badline">לא הצלחתי להציג את הקובץ כאן. <a href={src} target="_blank" rel="noopener">פתחו אותו בכרטיסייה חדשה</a>.</div>}
      {!err && !doc && <div className="muted" style={{ padding: "1rem" }}>טוען את המצגת…</div>}
      {doc && Array.from({ length: doc.numPages }, (_, i) => <Page key={src + i} doc={doc} n={i + 1} width={w} />)}
    </div>
  );
}

export function PdfModal({ src, title, onClose }) {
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
          <a className="btn btn-sm" href={src} target="_blank" rel="noopener"><Ico n="ext" s={14} /> בכרטיסייה חדשה</a>
          <button className="btn btn-sm" onClick={onClose} aria-label="סגירה"><Ico n="x" s={16} /></button>
        </div>
        <PdfView src={src} height="calc(100vh - 140px)" />
      </div>
    </div>
  );
}
