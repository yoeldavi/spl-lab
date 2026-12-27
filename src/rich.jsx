import React, { useState } from "react";
import { Widget } from "./widgets.jsx";

// Inline markup: **bold**, `code`, ==mark==
export function T({ x }) {
  if (x == null) return null;
  const parts = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|==[^=]+==)/g;
  let last = 0, m, k = 0;
  const s = String(x);
  while ((m = re.exec(s))) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<b key={k++}>{tok.slice(2, -2)}</b>);
    else if (tok.startsWith("`")) parts.push(<code key={k++} className="ic" dir="ltr">{tok.slice(1, -1)}</code>);
    else parts.push(<span key={k++} className="mark">{tok.slice(2, -2)}</span>);
    last = m.index + tok.length;
  }
  if (last < s.length) parts.push(s.slice(last));
  return <>{parts}</>;
}

export function Ico({ n, s = 18 }) {
  const P = {
    book: "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5zm2 14h12",
    pen: "M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3",
    flask: "M9 3h6M10 3v6L4.5 18.5A1.6 1.6 0 0 0 5.9 21h12.2a1.6 1.6 0 0 0 1.4-2.5L14 9V3M7 15h10",
    back: "M9 6l6 6-6 6",
    next: "M15 6l-6 6 6 6",
    sun: "M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m11.4 1.4-1.4-1.4M6.3 6.3 4.9 4.9M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    menu: "M4 7h16M4 12h16M4 17h16",
    check: "M5 12l5 5 9-10",
    file: "M7 3h7l5 5v13H7zM14 3v5h5",
    x: "M6 6l12 12M18 6L6 18",
    route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12-10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7",
    chip: "M8 3v3m4-3v3m4-3v3M8 18v3m4-3v3m4-3v3M3 8h3m-3 4h3m-3 4h3m12-8h3m-3 4h3m-3 4h3M6 6h12v12H6z",
    bulb: "M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    play: "M7 5l12 7-12 7z",
    alert: "M12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
    gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
    msg: "M4 5h16v11H8l-4 4z",
    ext: "M14 4h6v6m0-6L10 14M18 14v6H4V6h6",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    archive: "M3 5h18v4H3zM5 9v10h14V9M10 13h4",
    max: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    min: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
    spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
    send: "M4 12l16-8-6 16-2.5-6.5z",
    key: "M14 10a4 4 0 1 0-3.5 4L9 15.5V18H6.5v2H4v-2.5l6-6M15.5 7.5h.01",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n] || P.file} />
    </svg>
  );
}

export function Reveal({ q, a, label = "בדקו שהבנתם" }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={"reveal" + (open ? " open" : "")}>
      <div style={{ display: "flex", gap: ".7rem", alignItems: "flex-start" }}>
        <span className="reveal-q">?</span>
        <div style={{ flex: 1 }}>
          <div className="kicker" style={{ marginBottom: ".2rem" }}>{label}</div>
          <div style={{ fontWeight: 550 }}><T x={q} /></div>
          {!open && <button className="btn btn-sm btn-soft" style={{ marginTop: ".6rem" }} onClick={() => setOpen(true)}>חשבו רגע… ואז חשפו</button>}
          {open && <div className="reveal-a enter">{Array.isArray(a) ? <Blocks blocks={a} /> : <p><T x={a} /></p>}</div>}
        </div>
      </div>
    </div>
  );
}

const CALL = {
  analogy: { t: "תחשבו על זה כך", ic: "bulb", c: "var(--note)" },
  bts: { t: "מאחורי הקלעים", ic: "gear", c: "var(--note)" },
  tip: { t: "טיפ למבחן", ic: "check", c: "var(--ok)" },
  note: { t: "שימו לב", ic: "alert", c: "var(--accent)" },
  exam: { t: "מה בודקים במבחן", ic: "flask", c: "var(--blue)" },
};

export function CodeBlock({ b }) {
  const [sel, setSel] = useState(null);
  const lines = b.src.replace(/\n$/, "").split("\n");
  const notes = b.notes || {};
  const hasNotes = Object.keys(notes).length > 0;
  return (
    <div className="codebox">
      <div className="codebar">
        <span className="dots"><i /><i /><i /></span>
        <span className="mono codetitle">{b.title || b.lang}</span>
        {hasNotes && <span className="codehint">לחצו על שורה מסומנת להסבר</span>}
      </div>
      <div className="codepre" dir="ltr">
        {lines.map((ln, i) => {
          const no = i + 1;
          const has = notes[no];
          return (
            <div key={i}>
              <div className={"cl" + (has ? " has" : "") + (sel === no ? " on" : "")} onClick={() => has && setSel(sel === no ? null : no)}>
                <span className="ln">{no}</span>
                <span className="lc">{ln || " "}</span>
                {has && <span className="ldot" />}
              </div>
              {sel === no && (
                <div className="tutorbub enter" dir="rtl">
                  <span className="tb-ic"><Ico n="msg" s={15} /></span>
                  <div><T x={notes[no]} /></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {b.out && (
        <div className="codeout" dir="ltr"><span className="kicker">output</span><pre>{b.out}</pre></div>
      )}
    </div>
  );
}

export function Blocks({ blocks }) {
  if (!blocks) return null;
  return blocks.map((b, i) => <Block key={i} b={b} />);
}

function Block({ b }) {
  if (typeof b === "string") return <p><T x={b} /></p>;
  switch (b.t) {
    case "p": return <p><T x={b.x} /></p>;
    case "h": return <h4 className="bh"><T x={b.x} /></h4>;
    case "list": {
      const L = b.ol ? "ol" : "ul";
      return <L className="blist">{b.items.map((it, i) => <li key={i}><T x={it} /></li>)}</L>;
    }
    case "def":
      return (
        <div className="def">
          <span className="tag">{b.tag || "הגדרה"}</span>
          <h4><T x={b.h} /></h4>
          {[].concat(b.x).map((x, i) => <p key={i}><T x={x} /></p>)}
        </div>
      );
    case "code": return <CodeBlock b={b} />;
    case "table":
      return (
        <div className="tbl-wrap xscroll" style={{ margin: "1rem 0" }}>
          <table className="tbl">
            <thead><tr>{b.head.map((h, i) => <th key={i}><T x={h} /></th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><T x={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case "trap":
      return (
        <div className="trap">
          <div className="trap-h"><Ico n="alert" s={16} /> הבלבול הנפוץ</div>
          <div className="trap-row bad"><b>✗</b><span><T x={b.w} /></span></div>
          <div className="trap-row good"><b>✓</b><span><T x={b.r} /></span></div>
        </div>
      );
    case "check": return <Reveal q={b.q} a={b.a} />;
    case "widget": return <Widget name={b.name} props={b.props || {}} />;
    case "steps":
      return (
        <ol className="story-flow" style={{ margin: "1rem 0" }}>
          {b.items.map((it, i) => <li key={i} style={{ "--fc": "var(--accent)" }}><span className="stepnum">{i + 1}</span><span><T x={it} /></span></li>)}
        </ol>
      );
    default: {
      const c = CALL[b.t];
      if (c) {
        return (
          <div className="callout" style={{ "--cc": c.c }}>
            <div className="ct"><span className="c-ic"><Ico n={c.ic} s={14} /></span>{b.title || c.t}</div>
            {[].concat(b.x).map((x, i) => <p key={i}><T x={x} /></p>)}
          </div>
        );
      }
      return null;
    }
  }
}
