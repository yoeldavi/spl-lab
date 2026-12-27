# תכנות מערכות (SPL) · מעבדת הקורס

אתר לימוד אינטראקטיבי לקורס תכנות מערכות באוניברסיטת בן־גוריון (המרצה: גיל אינציגר).
9 הרצאות, ולכל הרצאה שלוש לשוניות: **הרצאה**, **תרגול** ו**פתרון תרגילים**.

בכל הרצאה יש חלונית צד מסונכרנת: **המצגת המקורית** (כתמונות, כך שהעברית נראית בדיוק כמו במקור בכל דפדפן) ו**הסיכום של מני** (bguspl). כשעוברים נושא, או גוללים בתוך נושא, שתיהן גוללות למקום המתאים.

האתר עובד מ-GitHub Pages או מכל שרת סטטי (לסיכומים צריך `fetch`, ולכן לא תמיד מ-`file://`).

## מבנה התיקייה

```
index.html              האתר המוכן (נוצר ע״י scripts/build.py, לא לערוך ידנית)
assets/pdf/lectures/    מצגות ההרצאות: lecture-1.pdf … lecture-9.pdf
assets/pdf/exams/       מבחני 2024 (מועדים א, ב, ג) והפתרונות הרשמיים
assets/pdf/archive/     כל מבחני העבר 2003–2025 + פתרונות (מאתר הקורס)
assets/pages/           כל עמוד של כל PDF כתמונת WebP + manifest.json (נוצר ע״י scripts/pages.py)
assets/meni/            הסיכומים והתרגולים של מני כ-HTML, עם עוגן לכל כותרת (נוצר ע״י scripts/meni.py)
content/meni-*          קובצי המקור (markdown) של אתר הקורס bguspl.github.io
src/
  app.jsx               מבנה האתר: סרגל צד, מסך שבוע, הרצאה, תרגול, תרגילים
  rich.jsx              רכיבי תוכן: פסקאות, קוד עם הסבר לכל שורה, טבלאות, ״בדקו שהבנתם״
  widgets.jsx           הסימולציות האינטראקטיביות (מחסנית/Heap, ת׳רדים, CAS, Reactor, JOIN…)
  data/l1.js … l9.js    התוכן של כל הרצאה + השאלות האמריקאיות שלה
  data/tut1.js          תרגול 1 (PS1) וקבצי הקוד שלו
  data/exams.js         שאלות ממבחני עבר, משויכות להרצאות, עם פתרונות
  data/sync.js          לכל נושא: באיזה עמוד במצגת ובאיזו כותרת בסיכום של מני הוא מתחיל
  data/archive.js       רשימת מבחני הארכיון
  studypane.jsx         החלונית המסונכרנת (מצגת + מני נוטס)
  styles/base.css       מערכת העיצוב (צבעים, כרטיסים, כפתורים, מצב כהה)
  styles/app.css        תוספות לאתר הזה
scripts/build.py        בונה את index.html מ-src/
```

| הרצאה | נושא | קובץ מקורי |
|---|---|---|
| 1 | סביבת זמן ריצה, תהליכים ו-JVM | הרצאה1 - 2025.pdf |
| 2 | זיכרון: חומרה, אסמבלי, Stack ו-Heap | lecture 2.pdf |
| 3 | משתנים, מצביעים, רפרנסים ואובייקטים ב-C++ | lecture3 - 2024.pdf |
| 4 | ירושה, פולימורפיזם ו-vtable | lecture-5a-2024.pdf (עמ׳ 41–51) |
| 5 | מבוא למקביליות: Threads ו-Design by Contract | lecture-5-2024.pdf |
| 6 | בטיחות ונכונות: סנכרון ו-Immutable | lecture-6-2024.pdf |
| 7 | Lock-free, המתנה, סמפורים ו-Liveness | lecture-7-2024.pdf |
| 8 | תקשורת: TCP/UDP, BaseServer, Reactor ושרת פקודות | lecture-8-2024.pdf |
| 9 | בסיסי נתונים, SQL ו-Python | lecture-910.pdf |

## עריכה ובנייה מחדש

```
npm install
python3 scripts/pages.py   # רק אם הוספתם/החלפתם PDF של הרצאה או מבחן
python3 scripts/meni.py    # רק אם עדכנתם את content/meni-*
npm run build              # = python3 scripts/build.py
```

כדי לשנות לאן החלונית קופצת בנושא מסוים: עורכים את `src/data/sync.js` (`p` = מספר עמוד ב-PDF, `m` = `מסמך#עוגן` מתוך `src/data/meniIndex.js`).

כדי להוסיף תרגול לשבוע: מוסיפים ערך ל-`TUTS` ב-`src/data/tut1.js` (המפתח הוא מספר ההרצאה), באותו מבנה של תרגול 1, ובונים מחדש.

## לתשומת לב

מצגות ההרצאות, המבחנים, הפתרונות והסיכומים של מני שייכים לסגל הקורס. הריפו פרטי ומיועד ללימוד אישי.
אם האתר יהפוך לציבורי או יימכר, צריך להוציא את `assets/pdf/`, `assets/pages/`, `assets/meni/` ואת נוסחי שאלות המבחן, או לקבל רשות.

ההתקדמות (נושאים שהושלמו, תשובות) נשמרת ב-localStorage של הדפדפן בלבד.

## Meni's notes (Hebrew) and the AI tutor

- `assets/pdf/meni-notes.pdf` — Meni Adler's Hebrew course summary (192 pages), one document for the whole course.
  Rendered to `assets/pages/meni-notes/NNN.webp` (`pdftoppm -r 150` + WebP q78). The side pane shows one document at a
  time: the lecture's summary slides **or** Meni's notes. Each lecture topic in `src/data/sync.js` has
  `p` (slide page) and `mn: [page, fraction-of-page]` (where the topic starts in the notes); the pane scrolls
  proportionally between the current topic's anchor and the next one as you read. Drag the pane's edge to resize; the
  ⛶ button opens it full screen.
- The weeks menu is hidden behind the ☰ button (top right).
- **מורה פרטי** (bottom-left): a Gemini chat. "חיבור ג'מיני" opens Google AI Studio's key page; paste the key and press
  חיבור. The site lists the models available to the key, picks a fast Flash model, tests it with a real request, and
  stores key + model in this browser's localStorage only (never in the repo). Every question is sent with what is on
  screen: lecture, topic, the topic's text and the text of the slide / notes page in the pane (`assets/pagetext.json`,
  extracted with `pdftotext`). Code: `src/tutor.jsx`, `src/ctx.js`.
  Note: inside a Claude artifact the browser blocks requests to external servers, so the tutor works on GitHub Pages
  or when the site is opened locally.
