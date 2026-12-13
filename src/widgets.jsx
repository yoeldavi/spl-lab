import React, { useState } from "react";
import { T, Ico, CodeBlock } from "./rich.jsx";

function W({ kick = "אינטראקטיבי · נסו בעצמכם", title, children, take }) {
  return (
    <div className="widget">
      <div className="widget-head"><span className="widget-ic"><Ico n="play" s={16} /></span><div><div className="widget-kick">{kick}</div><div style={{ fontWeight: 600 }}>{title}</div></div></div>
      <div className="widget-body">{children}{take && <div className="takeaway"><Ico n="bulb" s={18} /><span><b>השורה התחתונה: </b><T x={take} /></span></div>}</div>
    </div>
  );
}
const Btn = ({ on, children, ...p }) => <button className={"pillbtn" + (on ? " on" : "")} {...p}>{children}</button>;

// 1 ---------- process state machine
function ProcStates() {
  const ST = { Created: "נוצר", Runnable: "ממתין לתור", Running: "רץ על המעבד", Blocked: "חסום (מחכה ל-I/O)", Terminated: "הסתיים" };
  const EV = [
    ["admitted", "Created", "Runnable", "מערכת ההפעלה סיימה לבנות את התהליך (PCB, זיכרון, PC על main) ומכניסה אותו לתור"],
    ["dispatch", "Runnable", "Running", "ה-Scheduler בחר בו: הנתונים שלו נטענים לרגיסטרים והמעבד מתחיל לבצע"],
    ["pre-empt", "Running", "Runnable", "נגמר לו פרק הזמן: מערכת ההפעלה שומרת את המצב שלו ומכניסה מישהו אחר"],
    ["I/O wait", "Running", "Blocked", "התהליך ביקש לקרוא מקובץ או מהרשת. אין טעם שיתפוס מעבד בזמן ההמתנה"],
    ["I/O done", "Blocked", "Runnable", "המידע הגיע. הוא לא חוזר ישר לרוץ, אלא לתור ומחכה לתורו"],
    ["exit", "Running", "Terminated", "הגענו לסוף main. המשאבים משתחררים לשימוש חוזר"],
  ];
  const [s, setS] = useState("Created");
  const [log, setLog] = useState([]);
  const pos = { Created: [70, 40], Runnable: [190, 130], Running: [430, 130], Blocked: [310, 230], Terminated: [550, 40] };
  return (
    <W title="מכונת המצבים של תהליך" take="תהליך לא רץ ברצף מההתחלה עד הסוף. הוא קופץ בין מצבים, ומערכת ההפעלה מחליטה מתי. רק מ-Running אפשר להגיע ל-Blocked או ל-Terminated.">
      <svg viewBox="0 0 620 280" className="svgltr" style={{ width: "100%", maxHeight: 260 }}>
        {[["Created", "Runnable"], ["Runnable", "Running"], ["Running", "Runnable"], ["Running", "Blocked"], ["Blocked", "Runnable"], ["Running", "Terminated"]].map(([a, b], i) => {
          const [x1, y1] = pos[a], [x2, y2] = pos[b];
          const off = a === "Running" && b === "Runnable" ? 18 : a === "Runnable" && b === "Running" ? -18 : 0;
          return <line key={i} x1={x1} y1={y1 + off} x2={x2} y2={y2 + off} stroke="var(--line-strong)" strokeWidth="2" markerEnd="url(#ar)" />;
        })}
        <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)" /></marker></defs>
        {Object.keys(ST).map((k) => {
          const [x, y] = pos[k];
          const on = k === s;
          return (
            <g key={k}>
              <rect x={x - 62} y={y - 22} width="124" height="44" rx="14" fill={on ? "var(--accent)" : "var(--surface)"} stroke={on ? "var(--accent)" : "var(--line-strong)"} strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" style={{ fontSize: 15, fontWeight: 600, fill: on ? "#fff" : "var(--ink)" }}>{k}</text>
            </g>
          );
        })}
      </svg>
      <div className="wrow">
        {EV.map(([e, from, to, why]) => (
          <button key={e} className="pillbtn mono" disabled={s !== from} onClick={() => { setS(to); setLog([{ e, from, to, why }, ...log].slice(0, 4)); }}>{e}</button>
        ))}
        <button className="pillbtn" onClick={() => { setS("Created"); setLog([]); }}>איפוס</button>
      </div>
      <div className="wstat">מצב נוכחי: <b dir="ltr">{s}</b> · {ST[s]}</div>
      {log.map((l, i) => <div key={i} className={"wlog" + (i ? " old" : "")}><b dir="ltr">{l.from} → {l.to}</b> · <T x={l.why} /></div>)}
    </W>
  );
}

// 2 ---------- compile pipeline
function CompilePipe({ start = "cpp" }) {
  const P = {
    cpp: [
      ["כתיבה", "hello.cpp", "המתכנת כותב קוד ב-C++ בשפה עילית: פונקציות, משתנים, מחלקות."],
      ["Preprocessor", "hello.cpp (מורחב)", "מוחק הערות ומבצע כל פקודת `#`. כל `#include` מוחלף בתוכן הקובץ כולו, ממש העתק־הדבק."],
      ["Compiler", "hello.s", "מתרגם לאסמבלי של המעבד הספציפי. כאן נבדקים טיפוסים ותחביר, וכאן נולדות שגיאות הקומפילציה."],
      ["Assembler", "hello.o", "הופך את האסמבלי לקוד מכונה בינארי (object file). עדיין חסרות כתובות של פונקציות מקבצים אחרים."],
      ["Linker", "bin/main", "מחבר את כל קבצי ה-`.o` והספריות, משלים כתובות חסרות ומסמן את `main` כנקודת ההתחלה. התוצאה רצה רק על מערכת ההפעלה שעבורה קומפלה."],
      ["הרצה", "תהליך", "מערכת ההפעלה טוענת את הקובץ לזיכרון, יוצרת תהליך ומכניסה אותו לתור (Created → Runnable)."],
    ],
    java: [
      ["כתיבה", "A.java", "המתכנת כותב קוד Java."],
      ["javac", "A.class", "הקומפיילר מתרגם ל-bytecode, שפת המכונה של מעבד וירטואלי. אין שלב אסמבלר, כי bytecode לא שייך לשום מעבד אמיתי."],
      ["java A", "תהליך JVM", "מערכת ההפעלה מריצה את ה-JVM כתוכנית רגילה, ומעבירה לה את שם המחלקה כפרמטר."],
      ["Interpreter", "ביצוע שורה־שורה", "ה-JVM מבצע את ה-bytecode בסימולציה. זה איטי יחסית אבל מתחיל מיד."],
      ["JIT", "קוד מכונה מקומי", "קטעים 'חמים' (למשל לולאות שרצות הרבה) מקומפלים בזמן ריצה לשפת המכונה האמיתית, כדי לרוץ מהר."],
      ["Class loader", "קישור בזמן ריצה", "בכל פעם שצריך מחלקה חדשה היא נטענת ומקושרת. ב-Java הקישור קורה בזמן ריצה, לא לפני."],
    ],
  };
  const [m, setM] = useState(start);
  const [k, setK] = useState(0);
  const st = P[m];
  return (
    <W title="מקוד מקור לתהליך רץ" take="ב-C++ כל העבודה נעשית מראש ומייצרת קובץ שמתאים למערכת הפעלה אחת. ב-Java עושים חצי עבודה מראש (bytecode) ואת השאר ה-JVM עושה בזמן ריצה, ולכן אותו קובץ רץ בכל מקום שיש בו JVM.">
      <div className="wrow"><Btn on={m === "cpp"} onClick={() => { setM("cpp"); setK(0); }}>C++</Btn><Btn on={m === "java"} onClick={() => { setM("java"); setK(0); }}>Java</Btn></div>
      <div className="pipe">
        {st.map(([n, f], i) => (
          <button key={i} className={"pipe-st" + (i === k ? " on" : i < k ? " done" : "")} onClick={() => setK(i)}>
            <span className="pipe-n">{i + 1}</span><span className="pipe-name" dir="ltr">{n}</span><span className="pipe-f mono" dir="ltr">{f}</span>
          </button>
        ))}
      </div>
      <div className="wstat"><b dir="ltr">{st[k][0]}</b>: <T x={st[k][2]} /></div>
      <div className="wrow"><button className="pillbtn" disabled={k === 0} onClick={() => setK(k - 1)}>הקודם</button><button className="pillbtn on" disabled={k === st.length - 1} onClick={() => setK(k + 1)}>השלב הבא</button></div>
    </W>
  );
}

// 3 ---------- memory hierarchy
function MemPyramid() {
  const L = [
    ["Registers", "בתוך המעבד", "1 מחזור", 1, "בתים בודדים (32 רגיסטרים ב-MIPS)", "הנתונים של הפקודה הנוכחית, וגם רגיסטרים קבועים כמו `pc` (השורה הבאה) ו-`sp` (ראש המחסנית)."],
    ["Cache", "על השבב", "~3 מחזורים", 2, "קטן", "עותק של תאים 'פופולריים' מה-RAM שנקראו או נכתבו לאחרונה. בגללו שני ת'רדים על מעבדים שונים עלולים לראות ערכים שונים (Visibility, הרצאה 6)."],
    ["RAM", "רכיב נפרד, חשמלי", "~10 מחזורים", 3, "גיגה־בתים", "כל מה שהתהליך צריך בזמן ריצה: המחסנית, הערימה והקוד. נמחק כשאין חשמל."],
    ["Disk / SSD", "מגנטי או סמי־חשמלי", "~10,000 מחזורים", 5, "טרה־בתים", "מידע שצריך לשרוד אחרי סוף התהליך: קבצים, בסיסי נתונים (הרצאה 9)."],
    ["Tape", "אופטי", "איטי מאוד", 6, "עצום", "גיבויים."],
  ];
  const [i, setI] = useState(2);
  return (
    <W title="היררכיית הזיכרון: מהיר וקטן מול איטי וגדול" take="ככל שהגישה מהירה יותר, הזיכרון קטן ויקר יותר. לכן המחשב משתמש בכמה שכבות, וכל שכבה מחזיקה עותק של מה שהכי סביר שנצטרך.">
      <div className="pyr">
        {L.map((l, k) => (
          <button key={k} className={"pyr-row" + (k === i ? " on" : "")} style={{ width: `${40 + k * 15}%` }} onClick={() => setI(k)}>
            <b dir="ltr">{l[0]}</b><span className="mono">{l[2]}</span>
          </button>
        ))}
      </div>
      <div className="wstat"><b dir="ltr">{L[i][0]}</b> · {L[i][1]} · גודל: {L[i][4]}<br /><T x={L[i][5]} /></div>
    </W>
  );
}

// 4 ---------- stack/heap stepper (lecture 2 example)
function StackHeap() {
  const code = ["public static void main(String[] args) {", "    int k = sum(1, 2);", "    Pair p = new Pair(3, 4);", "    k = p.sum();", "}", "static int sum(int i, int j) {", "    int ret = i + j;", "    return ret;", "}"];
  const S = [
    { l: 1, st: [["main", [["k", "?"]]]], h: [], d: "נכנסים ל-main. ההגדרה `int k` הופכת ל-`push`: תא חדש במחסנית. עוד אין בו ערך." },
    { l: 2, st: [["main", [["k", "?"]]], ["sum", [["ra", "72"], ["i", "1"], ["j", "2"]]]], h: [], d: "קריאה ל-sum: `createAF` פותח מסגרת חדשה. דוחפים את כתובת החזרה (ra) ואחריה את הארגומנטים, ואז `pc = 6000`." },
    { l: 7, st: [["main", [["k", "?"]]], ["sum", [["ra", "72"], ["i", "1"], ["j", "2"], ["ret", "3"]]]], h: [], d: "בתוך sum: `push` למשתנה המקומי ret. קוראים את i ו-j לרגיסטרים, מחברים וכותבים את התוצאה בחזרה." },
    { l: 8, st: [["main", [["k", "3"]]]], h: [], d: "return: הערך עובר לרגיסטר מוסכם (R17), ארבעה `pop`, `removeAF`, ו-`pc` חוזר לכתובת ששמרנו. ב-main כותבים את R17 לתוך k." },
    { l: 3, st: [["main", [["k", "3"], ["p", "→1000"]]]], h: [["1000", "Pair", [["first", "3"], ["second", "4"]]]], d: "`new Pair` מקצה 2 תאים ב-Heap (כתובת 1000). במחסנית יש רק את p, שמחזיק את הכתובת. האובייקט עצמו לא במחסנית." },
    { l: 4, st: [["main", [["k", "3"], ["p", "→1000"]]], ["Pair.sum", [["ra", "…"], ["this", "→1000"], ["ret", "7"]]]], h: [["1000", "Pair", [["first", "3"], ["second", "4"]]]], d: "קריאה למתודה של אובייקט: בנוסף לכתובת החזרה נדחף גם `this`, כדי שהמתודה תדע של איזה אובייקט השדות." },
    { l: 5, st: [["main", [["k", "7"], ["p", "→1000"]]]], h: [["1000", "Pair", [["first", "3"], ["second", "4"]]]], d: "חזרנו: k = 7. שימו לב שהמסגרת של sum נעלמה לגמרי, אבל ה-Pair ב-Heap נשאר." },
    { l: 5, st: [], h: [["1000", "Pair (יתום)", [["first", "3"], ["second", "4"]]]], d: "סוף הבלוק: כל המשתנים יורדים מהמחסנית אוטומטית. ה-Pair כבר לא נגיש. ב-Java ה-Garbage Collector ינקה אותו, וב-C++ זו הייתה דליפת זיכרון אם לא עשינו `delete`." },
  ];
  const [k, setK] = useState(0);
  const s = S[k];
  return (
    <W title="צעד אחר צעד: מה קורה במחסנית וב-Heap" take="המחסנית מנוהלת לבד: כל בלוק פותח וסוגר מסגרת. ה-Heap גמיש, אבל מישהו צריך לשחרר אותו. ב-Java זה ה-GC, וב-C++ זה אתם.">
      <div className="sh-grid">
        <div className="sh-code" dir="ltr">{code.map((c, i) => <div key={i} className={"cl" + (s.l === i + 1 ? " on" : "")}><span className="ln">{i + 1}</span><span className="lc">{c}</span></div>)}</div>
        <div className="sh-mem">
          <div className="kicker">Stack (גדל מלמעלה)</div>
          <div className="stack">{s.st.length === 0 && <div className="muted empty">ריק</div>}{s.st.map(([n, vars], i) => (
            <div key={i} className={"frame" + (i === s.st.length - 1 ? " top" : "")}><div className="fname mono" dir="ltr">{n}</div>{vars.map(([a, b]) => <div key={a} className="cell mono" dir="ltr"><span>{a}</span><b>{b}</b></div>)}</div>
          ))}</div>
          <div className="kicker" style={{ marginTop: ".6rem" }}>Heap</div>
          <div className="heap">{s.h.length === 0 && <div className="muted empty">ריק</div>}{s.h.map(([ad, n, f]) => (
            <div key={ad} className="hobj"><div className="fname mono" dir="ltr">@{ad} {n}</div>{f.map(([a, b]) => <div key={a} className="cell mono" dir="ltr"><span>{a}</span><b>{b}</b></div>)}</div>
          ))}</div>
        </div>
      </div>
      <div className="wstat"><T x={s.d} /></div>
      <div className="wrow"><button className="pillbtn" disabled={!k} onClick={() => setK(k - 1)}>אחורה</button><span className="mono muted">{k + 1}/{S.length}</span><button className="pillbtn on" disabled={k === S.length - 1} onClick={() => setK(k + 1)}>צעד הבא</button></div>
    </W>
  );
}

// 5 ---------- parameter passing
function ParamPass() {
  const F = [
    ["sum1(int i, int j)", "sum1(a,b)", "by value", "שני int חדשים במסגרת: i=5, j=6 (עותקים).", "לא. היא משנה עותק."],
    ["sum2(Pair n)", "sum2(*pm)", "by value", "Pair שלם חדש במסגרת. נבנה ע״י ה-Copy Constructor.", "לא, ומשלמים על העתקה של אובייקט שלם."],
    ["sum3(int* pi, int* pj)", "sum3(&a,&b)", "by value", "שני מצביעים חדשים שמחזיקים את הכתובות של a ו-b.", "כן, דרך `*pi`. המצביע עצמו הוא עותק."],
    ["sum4(Pair* pn)", "sum4(pm)", "by value", "מצביע חדש עם אותה כתובת (100) של ה-Pair שב-Heap.", "כן, ואפילו יכולה לעשות לו `delete` בטעות. זה מסוכן."],
    ["sum5(int& i, int& j)", "sum5(a,b)", "by reference", "שום עותק. i ו-j הם שמות נוספים ל-a ול-b.", "כן, ישירות. `i++` משנה את a."],
    ["sum6(const Pair& n)", "sum6(*pm)", "by reference", "אין העתקה. n הוא כינוי ל-Pair שב-Heap, ו-const אוסר לשנות אותו.", "לא, בגלל ה-const. זו הדרך המומלצת להעביר אובייקט גדול לקריאה בלבד."],
    ["sum7(int*& pi, int*& pj)", "sum7(&a,&b)", "by reference", "כינוי למצביע עצמו. (בקוד בשקף זה לא מתקמפל, כי `&a` הוא ערך זמני. צריך משתנה מצביע.)", "כן, ואפילו להפנות את המצביע של הקורא למקום אחר."],
    ["sum8(Pair*& pn)", "sum8(pm)", "by reference", "כינוי למשתנה pm של הקורא.", "כן, את האובייקט וגם את pm עצמו."],
  ];
  const [i, setI] = useState(0);
  const f = F[i];
  return (
    <W title="8 דרכים להעביר את אותו מידע לפונקציה" take="ברירת המחדל ב-C++ היא העתקה. `&` ליד הטיפוס בחתימה אומר 'אל תעתיק, תן לי גישה למקור'. כלל אצבע: טיפוסים פשוטים by value, אובייקטים גדולים by `const&`.">
      <div className="wstat mono" dir="ltr" style={{ fontSize: ".85rem" }}>int a(5); int b(6); Pair* pm = new Pair(3,4); // pm = 100</div>
      <div className="wrow">{F.map((x, k) => <Btn key={k} on={k === i} onClick={() => setI(k)}>{x[0].split("(")[0]}</Btn>)}</div>
      <div className="tbl-wrap"><table className="tbl"><tbody>
        <tr><th>חתימה</th><td className="mono" dir="ltr">int {f[0]}</td></tr>
        <tr><th>קריאה</th><td className="mono" dir="ltr">{f[1]}</td></tr>
        <tr><th>סוג העברה</th><td><span className={"chip " + (f[2] === "by value" ? "" : "okc")}>{f[2]}</span></td></tr>
        <tr><th>מה נוצר במסגרת החדשה</th><td><T x={f[3]} /></td></tr>
        <tr><th>יכולה לשנות את המקור?</th><td><T x={f[4]} /></td></tr>
      </tbody></table></div>
    </W>
  );
}

// 6 ---------- shallow vs deep assignment
function ShallowDeep() {
  const [mode, setMode] = useState("def");
  const [st, setSt] = useState(0);
  const reset = (m) => { setMode(m); setSt(0); };
  const s1bag = st === 0 ? "300" : mode === "def" ? "500" : "700";
  const bags = st === 0 ? [["300", "Bag7", "s1"], ["500", "Bag5", "s2"]]
    : mode === "def" ? [["300", "Bag7", "אף אחד! (דליפה)"], ["500", "Bag5", "s1 וגם s2"]]
    : [["500", "Bag5", "s2"], ["700", "Bag5 (עותק)", "s1"]];
  const msg = [
    "שני סטודנטים, לכל אחד תיק משלו ב-Heap.",
    mode === "def" ? "אופרטור ההשמה של ברירת המחדל מעתיק שדה־שדה, כולל **הכתובת** של התיק. עכשיו שניהם מצביעים על אותו Bag5, ו-Bag7 נשאר בלי אף מצביע: דליפת זיכרון." : "המימוש שלנו: `delete _bag` לתיק הישן, ואז `_bag = other._bag->clone()`. לכל אחד יש שוב תיק משלו.",
    mode === "def" ? "סוף הבלוק: הדיסטרקטור של s2 עושה `delete` ל-500, ואז הדיסטרקטור של s1 עושה `delete` ל-500 שוב. **Double delete**, התנהגות לא מוגדרת." : "סוף הבלוק: כל דיסטרקטור מוחק את התיק שלו. אין דליפה ואין מחיקה כפולה.",
  ][st];
  return (
    <W title="s1 = s2 כשיש שדה מצביע" take="ברגע שלמחלקה יש מצביע שהיא אחראית עליו, ברירות המחדל של הקומפיילר (העתקה רדודה) שגויות. צריך לממש את שלושתם יחד: Destructor, Copy Constructor ו-operator=. זה ה-Rule of 3.">
      <div className="wrow"><Btn on={mode === "def"} onClick={() => reset("def")}>operator= ברירת מחדל</Btn><Btn on={mode === "deep"} onClick={() => reset("deep")}>operator= שמימשנו (עמוק)</Btn></div>
      <div className="sd-grid">
        <div><div className="kicker">Stack</div>
          <div className="frame"><div className="fname mono" dir="ltr">s1</div><div className="cell mono" dir="ltr"><span>_bag</span><b>→{s1bag}</b></div></div>
          <div className="frame"><div className="fname mono" dir="ltr">s2</div><div className="cell mono" dir="ltr"><span>_bag</span><b>→500</b></div></div>
        </div>
        <div><div className="kicker">Heap</div>
          {bags.map(([a, n, o]) => <div key={a} className={"hobj" + (o.includes("דליפה") ? " leak" : o.includes("וגם") ? " shared" : "")}><div className="fname mono" dir="ltr">@{a} {n}</div><div className="muted" style={{ fontSize: ".8rem" }}>מי מצביע: {o}</div></div>)}
        </div>
      </div>
      <div className="wstat"><T x={msg} /></div>
      <div className="wrow">
        <button className="pillbtn on mono" disabled={st !== 0} onClick={() => setSt(1)}>s1 = s2;</button>
        <button className="pillbtn mono" disabled={st !== 1} onClick={() => setSt(2)}>{"}"} // סוף הבלוק</button>
        <button className="pillbtn" onClick={() => setSt(0)}>איפוס</button>
      </div>
    </W>
  );
}

// 7 ---------- vtable / binding
function VTable() {
  const [obj, setObj] = useState("B");
  const [virt, setVirt] = useState(true);
  const out = virt ? obj : "A";
  const steps = virt
    ? [`a מחזיק כתובת של אובייקט ${obj} ב-Heap`, `התא הראשון באובייקט הוא vptr, והוא מצביע ל-v-table של ${obj} (כתובת ${obj === "A" ? 100 : 200})`, `F היא המתודה הראשונה בטבלה, לכן ניגשים לתא 0: הכתובת ${obj === "A" ? 1000 : 2000}`, `pc = ${obj === "A" ? 1000 : 2000}, ולכן מודפס "${obj}"`]
    : ["F לא virtual, ולכן ה-Binding סטטי: נקבע בזמן קומפילציה", "הקומפיילר רואה רק את הטיפוס של המשתנה: `A* a`", "הוא כותב ישירות `pc = 1000` (A::F), בלי להסתכל על האובייקט", `מודפס "A", גם כשבפועל זה ${obj === "B" ? "B" : "A"}`];
  return (
    <W title="מי באמת רץ ב-a->F()?" take="`virtual` אומר לקומפיילר: אל תחליט עכשיו. במקום כתובת קבועה הוא כותב 'נוסחה' שקוראת את ה-vptr שבתחילת האובייקט בזמן ריצה. המחיר: תא נוסף בכל אובייקט ושתי גישות זיכרון נוספות בכל קריאה.">
      <div className="wstat mono" dir="ltr" style={{ fontSize: ".85rem" }}>class A {"{"} {virt ? "virtual " : ""}void F() {"{"} cout {"<<"} "A"; {"}"} {"}"};  class B : public A {"{"} {virt ? "virtual " : ""}void F() {"{"} cout {"<<"} "B"; {"}"} {"}"};<br />A* a = new {obj}(); a-&gt;F();</div>
      <div className="wrow">
        <Btn on={obj === "A"} onClick={() => setObj("A")}>new A()</Btn><Btn on={obj === "B"} onClick={() => setObj("B")}>new B()</Btn>
        <span style={{ width: 12 }} />
        <Btn on={virt} onClick={() => setVirt(true)}>עם virtual</Btn><Btn on={!virt} onClick={() => setVirt(false)}>בלי virtual</Btn>
      </div>
      <ol className="story-flow">{steps.map((x, i) => <li key={i} style={{ "--fc": "var(--accent)" }}><span className="stepnum">{i + 1}</span><span><T x={x} /></span></li>)}</ol>
      <div className="wstat">פלט: <b className="mono" style={{ fontSize: "1.2rem" }}>{out}</b> {virt ? "(dynamic binding)" : "(static binding)"}</div>
    </W>
  );
}

// 8 ---------- race simulator (Even.next)
function RaceSim() {
  const OPS = ["read 100,R1", "inc R1", "write R1,100", "read 100,R1", "inc R1", "write R1,100"];
  const init = () => ({ mem: 0, t: [{ pc: 0, r: null }, { pc: 0, r: null }], log: [] });
  const [s, setS] = useState(init);
  const step = (ti) => {
    const n = JSON.parse(JSON.stringify(s));
    const th = n.t[ti];
    if (th.pc >= 6) return;
    const op = th.pc % 3;
    if (op === 0) th.r = n.mem; else if (op === 1) th.r = th.r + 1; else n.mem = th.r;
    n.log.unshift(`T${ti + 1}: ${OPS[th.pc]}  →  R1=${th.r}, val=${n.mem}`);
    th.pc++;
    setS(n);
  };
  const preset = (seq) => { let n = init(); seq.forEach((ti) => { const th = n.t[ti]; const op = th.pc % 3; if (op === 0) th.r = n.mem; else if (op === 1) th.r++; else n.mem = th.r; n.log.unshift(`T${ti + 1}: ${OPS[th.pc]}  →  R1=${th.r}, val=${n.mem}`); th.pc++; }); setS(n); };
  const fin = s.t[0].pc === 6 && s.t[1].pc === 6;
  return (
    <W title="שני ת'רדים, מספר זוגי אחד: תשבצו בעצמכם" take="`val++` הוא לא פעולה אחת אלא שלוש (קריאה, הגדלה, כתיבה), ובין כל שתיים מערכת ההפעלה יכולה להחליף ת'רד. לכן אותה תוכנית יכולה לסיים ב-4, ב-3 או ב-2.">
      <div className="wrow"><span className="muted">תזמונים מההרצאה:</span>
        <button className="pillbtn" onClick={() => preset([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1])}>סדרתי → 4</button>
        <button className="pillbtn" onClick={() => preset([0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1])}>תרחיש 2 → 3</button>
        <button className="pillbtn" onClick={() => preset([0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1])}>תרחיש 3 → 2</button>
        <button className="pillbtn" onClick={() => setS(init())}>איפוס</button>
      </div>
      <div className="race">
        {[0, 1].map((ti) => (
          <div key={ti} className="rthread">
            <div className="fname">T{ti + 1} · <span className="mono">R1 = {s.t[ti].r == null ? "–" : s.t[ti].r}</span></div>
            {OPS.map((o, k) => <div key={k} className={"rop mono" + (k < s.t[ti].pc ? " done" : k === s.t[ti].pc ? " next" : "")} dir="ltr">{o}</div>)}
            <button className="pillbtn on" disabled={s.t[ti].pc >= 6} onClick={() => step(ti)}>צעד ב-T{ti + 1}</button>
          </div>
        ))}
        <div className="rmem"><div className="kicker">זיכרון @100</div><div className="bigval mono">{s.mem}</div></div>
      </div>
      {fin && <div className={"wstat " + (s.mem === 4 ? "okline" : "badline")}><T x={s.mem === 4 ? "4: תוצאה נכונה (כמו בהרצה סדרתית)." : `${s.mem}: תוצאה שגויה! ${s.mem % 2 ? "ובנוסף 3 הוא אי־זוגי, כלומר האינווריאנטה נשברה. זו בעיית **בטיחות**." : "2 עדיין זוגי, כך שהאובייקט בטוח, אבל זו לא תוצאה של אף הרצה סדרתית. זו בעיית **נכונות**."}`} /></div>}
      <div className="wlogbox mono" dir="ltr">{s.log.slice(0, 6).map((l, i) => <div key={i} style={{ opacity: 1 - i * 0.13 }}>{l}</div>)}</div>
    </W>
  );
}

// 9 ---------- monitor / lock sim
function LockSim() {
  const [owner, setOwner] = useState(null);
  const [q, setQ] = useState([]);
  const [msg, setMsg] = useState("לחצו על ת'רד כדי שינסה להיכנס ל-`synchronized(e)`.");
  const tryLock = (t) => {
    if (owner === t || q.includes(t)) return;
    if (!owner) { setOwner(t); setMsg(`${t} תפס את המנעול ונכנס לקטע הקריטי.`); }
    else { setQ([...q, t]); setMsg(`${t} מצא את e נעול ע״י ${owner}, ולכן עבר למצב **blocked** ונכנס לרשימת הממתינים.`); }
  };
  const unlock = () => {
    if (!owner) return;
    if (q.length) { const [n, ...r] = q; setOwner(n); setQ(r); setMsg(`${owner} שחרר. כל הממתינים חוזרים ל-runnable, ואחד מהם (כאן ${n}) תופס. אין הבטחה שזה יהיה הוותיק ביותר: synchronized לא הוגן.`); }
    else { setMsg(`${owner} שחרר. המנעול פנוי.`); setOwner(null); }
  };
  return (
    <W title="המנעול של אובייקט: <בעלים, [ממתינים]>" take="לכל אובייקט ב-Java יש מבנה נעילה: מי מחזיק אותו ומי חסום עליו. זה הסימון שהמרצה משתמש בו בשקפים: `e: <T3, [T2]>`.">
      <div className="lockview mono" dir="ltr">e: &lt;{owner || "_"}, [{q.join(", ")}]&gt;</div>
      <div className="wrow">{["T1", "T2", "T3"].map((t) => <button key={t} className="pillbtn" disabled={owner === t || q.includes(t)} onClick={() => tryLock(t)}>{t}: e.next()</button>)}
        <button className="pillbtn on" disabled={!owner} onClick={unlock}>{owner || "בעלים"} יוצא מהבלוק</button>
        <button className="pillbtn" onClick={() => { setOwner(null); setQ([]); setMsg("אופס."); }}>איפוס</button></div>
      <div className="wstat"><T x={msg} /></div>
    </W>
  );
}

// 10 ---------- CAS loop
function CasSim() {
  const init = () => ({ val: 0, t: [{ st: 0, old: null, nw: null }, { st: 0, old: null, nw: null }], log: [] });
  const [s, setS] = useState(init);
  const act = (ti) => {
    const n = JSON.parse(JSON.stringify(s));
    const th = n.t[ti];
    if (th.st === 0) { th.old = n.val; th.nw = th.old + 2; th.st = 1; n.log.unshift(`T${ti + 1}: oldVal=get()=${th.old}, newVal=${th.nw}`); }
    else if (th.st === 1) {
      if (n.val === th.old) { n.val = th.nw; th.st = 2; n.log.unshift(`T${ti + 1}: cas(${th.old},${th.nw}) ✓ הצליח. val=${n.val}`); }
      else { n.log.unshift(`T${ti + 1}: cas(${th.old},${th.nw}) ✗ נכשל: val כבר ${n.val}. חוזרים ללולאה`); th.st = 0; }
    }
    setS(n);
  };
  return (
    <W title="לולאת CAS: נכשלים, מנסים שוב, אף אחד לא נחסם" take="אף ת'רד לא עובר ל-blocked. מי שנכשל פשוט קורא את הערך העדכני ומנסה שוב. התוצאה תמיד 4, בלי מנעול ובלי מערכת ההפעלה.">
      <div className="wstat mono" dir="ltr" style={{ fontSize: ".85rem" }}>do {"{"} oldVal = val.get(); newVal = oldVal + 2; {"}"} while (!val.compareAndSet(oldVal, newVal));</div>
      <div className="race">
        {[0, 1].map((ti) => { const th = s.t[ti]; return (
          <div key={ti} className="rthread">
            <div className="fname">T{ti + 1}</div>
            <div className="mono" dir="ltr">oldVal = {th.old ?? "–"} · newVal = {th.nw ?? "–"}</div>
            <div className="muted" style={{ fontSize: ".85rem" }}>{th.st === 2 ? "✓ סיים" : th.st === 0 ? "הצעד הבא: get" : "הצעד הבא: cas"}</div>
            <button className="pillbtn on" disabled={th.st === 2} onClick={() => act(ti)}>{th.st === 0 ? "get()" : "cas()"}</button>
          </div>); })}
        <div className="rmem"><div className="kicker">AtomicInteger val</div><div className="bigval mono">{s.val}</div></div>
      </div>
      <div className="wrow"><span className="muted">נסו: get ב-T1, get ב-T2, cas ב-T1, cas ב-T2</span><button className="pillbtn" onClick={() => setS(init())}>איפוס</button></div>
      <div className="wlogbox mono" dir="ltr">{s.log.slice(0, 6).map((l, i) => <div key={i}>{l}</div>)}</div>
    </W>
  );
}

// 11 ---------- dining philosophers
function Philosophers() {
  const [mode, setMode] = useState("naive");
  const [phase, setPhase] = useState(0);
  const N = 5;
  const first = (i) => { const l = i, r = (i + 1) % N; return mode === "naive" ? l : Math.min(l, r); };
  const second = (i) => { const l = i, r = (i + 1) % N; return mode === "naive" ? r : Math.max(l, r); };
  // phase1: everyone grabs first fork in order 0..4 if free
  const owner = Array(N).fill(null);
  const hold = Array.from({ length: N }, () => []);
  if (phase >= 1) for (let i = 0; i < N; i++) { const f = first(i); if (owner[f] == null) { owner[f] = i; hold[i].push(f); } }
  const eating = [];
  if (phase >= 2) for (let i = 0; i < N; i++) { if (hold[i].length === 1) { const f = second(i); if (owner[f] == null) { owner[f] = i; hold[i].push(f); eating.push(i); } } }
  const stuck = phase >= 2 && eating.length === 0;
  const state = (i) => (eating.includes(i) ? "אוכל" : hold[i].length === 1 ? "מחזיק מזלג, מחכה" : phase ? "חסום על המזלג הראשון" : "חושב");
  const P = (i) => { const a = (-90 + i * 72) * Math.PI / 180; return [160 + 105 * Math.cos(a), 150 + 105 * Math.sin(a)]; };
  const Fp = (i) => { const a = (-90 + i * 72 + 36) * Math.PI / 180; return [160 + 62 * Math.cos(a), 150 + 62 * Math.sin(a)]; };
  return (
    <W title="הפילוסופים הרעבים: התזמון הגרוע ביותר" take="Deadlock נולד מסימטריה: כולם תופסים באותו סדר ומחכים במעגל. Resource ordering (תמיד קודם את המזלג עם המזהה הקטן) שובר את המעגל, כי לפחות פילוסוף אחד מתחיל מהצד 'השני'.">
      <div className="wrow"><Btn on={mode === "naive"} onClick={() => { setMode("naive"); setPhase(0); }}>שמאל ואז ימין</Btn><Btn on={mode === "order"} onClick={() => { setMode("order"); setPhase(0); }}>Resource ordering</Btn></div>
      <svg viewBox="0 0 320 300" className="svgltr" style={{ width: "100%", maxHeight: 280 }}>
        <circle cx="160" cy="150" r="80" fill="var(--sunken)" />
        {Array.from({ length: N }).map((_, f) => { const [x, y] = Fp(f); const o = owner[f]; return <g key={"f" + f}><rect x={x - 14} y={y - 9} width="28" height="18" rx="6" fill={o == null ? "var(--surface)" : "var(--accent)"} stroke="var(--line-strong)" /><text x={x} y={y + 5} textAnchor="middle" style={{ fontSize: 11, fill: o == null ? "var(--ink)" : "#fff" }}>F{f}</text></g>; })}
        {Array.from({ length: N }).map((_, i) => { const [x, y] = P(i); const e = eating.includes(i); return <g key={i}><circle cx={x} cy={y} r="24" fill={e ? "var(--ok)" : stuck ? "var(--bad)" : "var(--surface)"} stroke="var(--line-strong)" strokeWidth="2" /><text x={x} y={y + 5} textAnchor="middle" style={{ fontSize: 14, fontWeight: 700, fill: e || stuck ? "#fff" : "var(--ink)" }}>P{i}</text></g>; })}
      </svg>
      <div className="wrow">
        <button className="pillbtn on" disabled={phase !== 0} onClick={() => setPhase(1)}>כולם תופסים את המזלג הראשון</button>
        <button className="pillbtn on" disabled={phase !== 1} onClick={() => setPhase(2)}>כולם מנסים את השני</button>
        <button className="pillbtn" onClick={() => setPhase(0)}>איפוס</button>
      </div>
      <div className="phgrid">{Array.from({ length: N }).map((_, i) => <div key={i} className="chip"><b>P{i}</b> <span className="mono" dir="ltr">({first(i)}→{second(i)})</span> {state(i)}</div>)}</div>
      {phase === 2 && <div className={"wstat " + (stuck ? "badline" : "okline")}>{stuck ? "Deadlock: כל אחד מחזיק מזלג אחד ומחכה לשכן. אף אחד לא ישחרר, כי אף אחד לא מגיע ל-eat()." : `אין חבק: ${eating.map((x) => "P" + x).join(", ")} אוכל/ים, ישחרר/ו את המזלגות, והשאר ימשיכו.`}</div>}
    </W>
  );
}

// 12 ---------- server concurrency models
function ServerModels() {
  const C = [4, 2, 5, 1, 3]; // messages per client session
  const [m, setM] = useState("single");
  const H = 16;
  const grid = C.map(() => Array(H).fill(""));
  if (m === "single") { let t = 0; C.forEach((len, c) => { for (let k = 0; k < len && t < H; k++) grid[c][t++] = "s"; }); }
  if (m === "tpc") C.forEach((len, c) => { for (let k = 0; k < len; k++) grid[c][k] = "s"; });
  if (m === "pool") { const free = [0, 0]; C.forEach((len, c) => { const w = free[0] <= free[1] ? 0 : 1; for (let k = 0; k < len && free[w] + k < H; k++) grid[c][free[w] + k] = "s"; free[w] += len; }); }
  if (m === "reactor") { const left = [...C]; let t = 0; while (left.some((x) => x > 0) && t < H) { let used = 0; for (let c = 0; c < C.length && used < 2; c++) { const cc = (c + t) % C.length; if (left[cc] > 0 && grid[cc][t] === "") { grid[cc][t] = "s"; left[cc]--; used++; } } t++; } }
  C.forEach((len, c) => { const last = grid[c].lastIndexOf("s"); for (let k = 0; k < last; k++) if (!grid[c][k]) grid[c][k] = "w"; });
  const info = {
    single: ["ת'רד 1", "לקוח אחד בכל רגע. השאר מחכים שהשיחה כולה תיגמר. פשוט, אבל לקוח איטי חוסם את כולם."],
    tpc: ["ת'רד לכל לקוח (5)", "כולם מקבלים שירות מיד, אבל כל לקוח חדש = ת'רד חדש. עם אלפי לקוחות השרת קורס, ואין שימוש חוזר בת'רדים."],
    pool: ["2 ת'רדים קבועים", "מספר ת'רדים חסום ושימוש חוזר בהם. אבל כל ת'רד 'תקוע' עם לקוח עד סוף השיחה: לא הוגן, ות'רד שמחכה ל-I/O לא עושה כלום."],
    reactor: ["ת'רד תקשורת + 2 עובדים", "הת'רדים מטפלים ב**הודעה** אחת בכל פעם, לא בשיחה שלמה, וה-I/O לא חוסם. כולם מתקדמים במקביל, הוגן ויעיל."],
  };
  return (
    <W title="אותם 5 לקוחות, 4 מודלים של שרת" take="ההבדל בין המודלים הוא רק מימוש אחר של `execute(handler)`. הפרוטוקול והקידוד נשארים זהים. זו בדיוק הנקודה של תבנית ה-BaseServer.">
      <div className="wrow">{[["single", "Single Thread"], ["tpc", "Thread per Client"], ["pool", "Thread Pool"], ["reactor", "Reactor"]].map(([k, t]) => <Btn key={k} on={m === k} onClick={() => setM(k)}>{t}</Btn>)}</div>
      <div className="tl" dir="ltr">
        {grid.map((row, c) => <div key={c} className="tlrow"><span className="tlname">client {c + 1}</span>{row.map((x, k) => <i key={k} className={x} />)}</div>)}
        <div className="tlrow"><span className="tlname">time →</span>{Array.from({ length: H }).map((_, k) => <i key={k} className="axis">{k % 4 === 0 ? k : ""}</i>)}</div>
      </div>
      <div className="wrow"><span className="chip"><i className="sw s" /> מקבל שירות</span><span className="chip"><i className="sw w" /> מחכה</span></div>
      <div className="wstat"><b>{info[m][0]}:</b> <T x={info[m][1]} /></div>
    </W>
  );
}

// 13 ---------- framing
function Framing() {
  const [msg, setMsg] = useState("hello");
  const b = Array.from(new TextEncoder().encode(msg));
  const hex = (x) => x.toString(16).padStart(2, "0");
  const len = b.length;
  const lenB = [(len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255];
  return (
    <W title="Encoding + Framing: איך הודעה הופכת לבתים" take="TCP מעביר זרם בתים בלי גבולות. הצד המקבל לא יודע איפה הודעה נגמרת, אלא אם הפרוטוקול קובע סימן (`\n`) או אורך מראש. `decodeNextByte` מקבל בית אחד בכל פעם ומחזיר `null` עד שהודעה שלמה.">
      <input className="field mono" dir="ltr" value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 24))} />
      <div className="kicker" style={{ marginTop: ".8rem" }}>LineMessageEncoderDecoder · UTF-8 + '\n'</div>
      <div className="bytes" dir="ltr">{b.map((x, i) => <span key={i} className="byte">{hex(x)}</span>)}<span className="byte sep">0a</span></div>
      <div className="kicker" style={{ marginTop: ".6rem" }}>ObjectEncoderDecoder-style · 4 length bytes + payload</div>
      <div className="bytes" dir="ltr">{lenB.map((x, i) => <span key={"l" + i} className="byte len">{hex(x)}</span>)}{b.map((x, i) => <span key={i} className="byte">{hex(x)}</span>)}</div>
      <div className="wstat">אורך התוכן: <b>{len}</b> בתים {msg !== msg.replace(/[^\x00-\x7F]/g, "") && "(שימו לב: תו שאינו ASCII, למשל עברית, תופס יותר מבית אחד ב-UTF-8)"}</div>
    </W>
  );
}

// 14 ---------- SQL join playground
function SqlJoin() {
  const S = [[17, "Dinna", 201], [89, "Danny", 202], [5, "Ringo", 202]];
  const Co = [[7, "infi"], [8, "spl"], [9, "ppl"]];
  const SC = [[17, 7, 70], [17, 8, 90], [89, 7, 80], [89, 8, 85]];
  const [j, setJ] = useState("inner");
  const [w, setW] = useState(false);
  let rows = [];
  const inner = SC.map(([s, c, g]) => [S.find((x) => x[0] === s), Co.find((x) => x[0] === c), g]);
  if (j === "inner" || j === "full") rows = inner.map(([s, c, g]) => [s[1], c[1], g, s[2]]);
  if (j === "right") rows = [...inner.map(([s, c, g]) => [s[1], c[1], g, s[2]]), ...Co.filter((c) => !SC.some((x) => x[1] === c[0])).map((c) => ["NULL", c[1], "NULL", null])];
  if (j === "left") rows = [...inner.map(([s, c, g]) => [s[1], c[1], g, s[2]]), ...S.filter((s) => !SC.some((x) => x[0] === s[0])).map((s) => [s[1], "NULL", "NULL", s[2]])];
  if (j === "full") rows = [...rows, ["NULL", "ppl", "NULL", null], ["Ringo", "NULL", "NULL", 202]];
  if (w) rows = rows.filter((r) => r[3] === 201);
  const Q = {
    inner: "FROM (Students INNER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)\n     INNER JOIN Courses ON StudentsCourses.CourseId = Courses.Id",
    left: "FROM (Students LEFT OUTER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)\n     LEFT OUTER JOIN Courses ON StudentsCourses.CourseId = Courses.Id",
    right: "FROM (Students INNER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)\n     RIGHT OUTER JOIN Courses ON StudentsCourses.CourseId = Courses.Id",
    full: "-- RIGHT OUTER query\nUNION\n-- LEFT OUTER query ... WHERE Courses.Name IS NULL",
  };
  return (
    <W title="מגרש משחקים ל-JOIN, על הנתונים מההרצאה" take="INNER JOIN משאיר רק שורות שיש להן התאמה בשני הצדדים. OUTER JOIN משאיר את כל השורות מצד אחד וממלא NULL כשאין התאמה. לכן Ringo (שלא לומד כלום) ו-ppl (שאף אחד לא לומד) מופיעים רק ב-OUTER.">
      <div className="wrow">{[["inner", "INNER"], ["left", "LEFT OUTER"], ["right", "RIGHT OUTER"], ["full", "UNION של שניהם"]].map(([k, t]) => <Btn key={k} on={j === k} onClick={() => setJ(k)}>{t}</Btn>)}<Btn on={w} onClick={() => setW(!w)}>WHERE Students.DeptId = 201</Btn></div>
      <pre className="sqlbox" dir="ltr">{"SELECT Students.Name, Courses.Name, StudentsCourses.Grade\n" + Q[j] + (w ? "\nWHERE Students.DeptId = 201" : "")}</pre>
      <div className="tbl-wrap"><table className="tbl" dir="ltr"><thead><tr><th>Students.Name</th><th>Courses.Name</th><th>Grade</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.slice(0, 3).map((c, k) => <td key={k} className={c === "NULL" ? "nullc" : ""}>{c}</td>)}</tr>)}</tbody></table></div>
      <div className="wstat">{rows.length} שורות</div>
    </W>
  );
}

// 15 ---------- make simulator
function MakeSim() {
  const init = { "src/hello.cpp": 1, "src/func.cpp": 1, "header/func.h": 1, "bin/hello.o": 0, "bin/func.o": 0, "bin/main": 0 };
  const [t, setT] = useState(init);
  const [clock, setClock] = useState(2);
  const [out, setOut] = useState(["$ ls bin/   (ריק, עוד לא בנינו כלום)"]);
  const rules = [
    ["bin/hello.o", ["src/hello.cpp"], "g++ -g -Wall -Weffc++ -std=c++11 -c -Iheader -o bin/hello.o src/hello.cpp"],
    ["bin/func.o", ["src/func.cpp"], "g++ -g -Wall -Weffc++ -std=c++11 -c -Iheader -o bin/func.o src/func.cpp"],
    ["bin/main", ["bin/hello.o", "bin/func.o"], "g++ -o bin/main bin/hello.o bin/func.o"],
  ];
  const make = () => {
    const n = { ...t }; let c = clock; const lines = ["$ make"];
    rules.forEach(([tg, deps, cmd]) => {
      if (!n[tg] || deps.some((d) => n[d] > n[tg])) { if (tg === "bin/main") lines.push("Linking"); lines.push(cmd); n[tg] = ++c; }
    });
    if (lines.length === 1) lines.push("make: Nothing to be done for 'all'.");
    setT(n); setClock(c); setOut(lines);
  };
  const touch = (f) => { const c = clock + 1; setClock(c); setT({ ...t, [f]: c }); setOut([`$ # ערכתם ושמרתם את ${f}`]); };
  const clean = () => { setT({ ...t, "bin/hello.o": 0, "bin/func.o": 0, "bin/main": 0 }); setOut(["$ make clean", "Cleaning", "rm -f bin/*.o bin/main"]); };
  return (
    <W title="סימולטור make על ה-makefile של התרגול" take="make משווה זמני שינוי: מטרה נבנית מחדש רק אם היא לא קיימת או שאחת התלויות חדשה ממנה. שימו לב: ב-makefile הזה `func.h` לא מופיע כתלות של אף מטרה, ולכן שינוי בו לא גורם לבנייה מחדש. במשימות שלכם הוסיפו את ה-headers לתלויות.">
      <div className="mk-files">{Object.keys(t).map((f) => <div key={f} className={"mk-f" + (f.startsWith("bin") ? (t[f] ? " built" : " none") : "")}><span className="mono" dir="ltr">{f}</span><span className="mono muted">{t[f] ? `t=${t[f]}` : "לא קיים"}</span></div>)}</div>
      <div className="wrow">
        {["src/hello.cpp", "src/func.cpp", "header/func.h"].map((f) => <button key={f} className="pillbtn mono" onClick={() => touch(f)}>edit {f.split("/")[1]}</button>)}
        <button className="pillbtn on mono" onClick={make}>make</button>
        <button className="pillbtn mono" onClick={clean}>make clean</button>
      </div>
      <pre className="term" dir="ltr">{out.join("\n")}</pre>
    </W>
  );
}

// 16 ---------- file explorer with annotated code
function Files({ files }) {
  const [i, setI] = useState(0);
  return (
    <W kick="סייר קוד · לחצו על שורה" title="קבצי התרגול, עם הסבר לכל שורה" take="בכל שורה מסומנת בנקודה יש הסבר מה היא עושה ומה קורה מאחורי הקלעים.">
      <div className="wrow">{files.map((f, k) => <Btn key={k} on={k === i} onClick={() => setI(k)}><span className="mono" dir="ltr">{f.title}</span></Btn>)}</div>
      <CodeBlock b={files[i]} key={i} />
    </W>
  );
}

const MAP = { procStates: ProcStates, compilePipe: CompilePipe, memPyramid: MemPyramid, stackHeap: StackHeap, paramPass: ParamPass, shallowDeep: ShallowDeep, vtable: VTable, race: RaceSim, lockSim: LockSim, cas: CasSim, philosophers: Philosophers, serverModels: ServerModels, framing: Framing, sqlJoin: SqlJoin, makeSim: MakeSim, files: Files };
export function Widget({ name, props }) {
  const C = MAP[name];
  return C ? <C {...props} /> : null;
}
