export default {
  n: 7,
  title: "Lock-free, המתנה, סמפורים ו-Liveness",
  sub: "CAS ו-Atomics, wait/notify ושלוש הטעויות הקלאסיות, Semaphore ו-Reader-Writer, ביטול ת׳רדים עם interrupt, ו-Deadlock, Livelock ו-Starvation.",
  lecDesc: "סנכרון בלי מנעולים, איך ת׳רד מחכה לתנאי בלי לבזבז מעבד, איך בונים מנעולים מתקדמים, ומה יכול לתקוע מערכת מקבילית לגמרי.",
  file: "lecture-7-2024.pdf",
  pdf: "assets/pdf/lectures/lecture-7.pdf",
  pages: "79–103",
  readings: ["Thread Safety: Locks and Atomic Operations", "bguspl liveliness-and-performance"],
  labIntro: "שאלות מבחן מההרצאה הזו: ״סנכרנו בגישת lock-free״ (וזהירות: busy-wait עם CAS על בוליאני הוא לא lock-free), ״ממשו Barrier עם wait/notifyAll״, ו״האם ייתכן deadlock / livelock / starvation, לפני ואחרי השינוי״.",
  topics: [
    {
      t: "CAS ו-Atomics",
      lead: "Compare-And-Swap היא פעולת מעבד אחת, אטומית: ״אם בכתובת הזו עדיין יש את הערך שאני מצפה לו, החלף אותו בערך חדש. אחרת, אל תיגע ותגיד לי שנכשלתי״. עם זה אפשר לסנכרן בלי מנעולים ובלי מערכת ההפעלה.",
      analogy: "עריכה בגוגל דוקס עם בדיקה: ״אני מעדכן את התא ל-5, בתנאי שהוא עדיין 3 כמו שראיתי קודם״. אם מישהו כבר שינה אותו, הניסיון נכשל, קוראים שוב ומנסים מחדש.",
      terms: [["CAS", "Compare-And-Swap, אטומי"], ["AtomicInteger / AtomicReference", "מחלקות Java שעוטפות CAS"], ["Lock-free", "אף ת׳רד לא נחסם"]],
      blocks: [
        { t: "code", title: "what CAS does (atomically!)", lang: "cpp", src: String.raw`boolean cas(int* address, int oldVal, int newVal) {
    if ((*address) == oldVal) {
        (*address) = newVal;
        return true;
    } else
        return false;
}`, notes: { 2: "הכול קורה **כפעולה אחת**. אין מצב ביניים שבו כבר השווינו ועוד לא החלפנו. אם היה, שני ת׳רדים היו יכולים לראות את אותו oldVal ושניהם היו מחליפים, בדיוק הבעיה של val++." } },
        { t: "p", x: "ב-Java: `AtomicInteger`, `AtomicBoolean`, `AtomicReference<T>` ועוד. משתנה מסוג Atomic הוא גם volatile. השאילתות משתמשות ב-`get()`, וכל פקודה שמשנה בנויה בתבנית קבועה:" },
        { t: "code", title: "the CAS loop pattern", lang: "java", src: String.raw`class Even {
    AtomicInteger val;
    public int get() { return val.get(); }
    public void next() {
        int oldVal, newVal;
        do {
            oldVal = val.get();
            newVal = oldVal + 2;
        } while (!val.compareAndSet(oldVal, newVal));
    }
}`, notes: { 7: "קוראים את הערך העכשווי.", 8: "מחשבים את הערך החדש **מקומית**. אף אחד אחר לא רואה את זה.", 9: "מנסים להחליף. אם מישהו שינה את val בינתיים, ה-CAS נכשל וחוזרים לשורה 7 עם הערך העדכני. (בשקף המתודה נקראת `cas`; ב-Java השם האמיתי הוא `compareAndSet`.)" } },
        { t: "widget", name: "cas" },
        { t: "code", title: "lock-free LinkedList.add", lang: "java", src: String.raw`AtomicReference<Link<T>> head = new AtomicReference<>(null);
public void add(T obj) {
    Link<T> oldVal, newVal;
    do {
        oldVal = head.get();
        newVal = new Link<T>(obj, oldVal);
    } while (!head.compareAndSet(oldVal, newVal));
}`, notes: { 6: "בונים חוליה חדשה שמצביעה לראש הנוכחי.", 7: "מחליפים את הראש רק אם הוא עדיין oldVal. אם ת׳רד אחר הוסיף בינתיים, בונים מחדש חוליה שמצביעה לראש החדש. התוצאות האפשריות: `1->2->null` או `2->1->null`, שתיהן נכונות." } },
        { t: "p", x: "לא תמיד פשוט לממש את זה לכל מתודה במחלקה. ב-Java יש מבני נתונים מוכנים: `ConcurrentHashMap`, `ConcurrentLinkedQueue` ועוד." },
      ],
    },
    {
      t: "Lock-free מול spin-lock עם CAS",
      lead: "אפשר להשתמש ב-CAS גם כדי לבנות מנעול: `while (!lock.cas(false,true));`. אבל זה **לא** lock-free. אם הת׳רד שעבר את השורה הזו נעצר, כל השאר תקועים בלולאה. ב-lock-free אמיתי, מי שנעצר לא מעכב אף אחד.",
      blocks: [
        { t: "code", title: "a spin-lock (NOT lock-free)", lang: "java", src: String.raw`AtomicBoolean lock = new AtomicBoolean(false);
while (!lock.compareAndSet(false, true));   // instead of synchronized(this) {
// ... code ...
lock.set(false);                            // instead of }`, notes: { 2: "busy-wait: מסתובבים עד שמצליחים ״לתפוס״. אם הת׳רד שתפס נגמר לו הזמן על המעבד, כל השאר מסתובבים לשווא עד שהוא יחזור." } },
        { t: "table", head: ["", "Spin lock", "תבנית CAS loop (lock-free)"], rows: [["מה קורה למי שמחכה", "מסתובב על שורה אחת עד שהמחזיק משחרר", "מנסה שוב את כל החישוב"], ["אם המחזיק נעצר", "כולם תקועים", "אחד מהאחרים יצליח"], ["Blocked?", "לא, אבל busy-wait", "לא"]] },
        { t: "def", h: "סנכרון lock-free", x: ["אין מעבר של ת׳רדים ממתינים למצב Blocked.", "אין חסימה של ת׳רדים אחרים על שורה מסוימת עד שהראשון יסיים קטע קוד."] },
        { t: "p", x: "למה בכלל להימנע ממנעולים? כל המתנה על מנעול מחייבת את מערכת ההפעלה להעביר ת׳רד ל-Blocked, כלומר context switch, וזה יקר. כשהקוד הקריטי קצר, CAS זול יותר. בנוסף נמנעים מ-deadlock (אם כי livelock עדיין אפשרי)." },
        { t: "exam", x: "מבחן 2024 מועד א, ״סנכרנו את add בגישת lock-free״. מהפתרון הרשמי: ״פתרון המבוסס על busy-wait עם CAS על משתנה בוליאני אינו lock-free, כפי שנלמד במפורש בהרצאה״." },
      ],
    },
    {
      t: "המתנה לתנאי: למה busy-wait שגוי",
      lead: "לפעמים פעולה לא יכולה לקרות עכשיו: אי אפשר להוציא מתור ריק. בתוכנית סדרתית אין טעם לחכות, אף אחד לא יוסיף. בתוכנית מקבילית כן: ת׳רד אחר עוד יכניס. השאלה היא איך לחכות.",
      blocks: [
        { t: "code", title: "attempt 1: busy wait inside synchronized", lang: "java", src: String.raw`public synchronized void add(T obj) {
    while (lst.size() == capacity);
    lst.add(obj);
}
public synchronized T remove() {
    while (lst.size() == 0);
    return lst.remove(0);
}`, notes: { 2: "שתי בעיות: (1) הת׳רד מחזיק את המנעול בזמן ההמתנה, כך שאף ת׳רד אחר לא יכול להיכנס ל-remove ולפנות מקום. ההמתנה לא תיגמר לעולם. (2) הוא שורף זמן מעבד על לולאה ריקה." } },
        { t: "p", x: "ניסיון שני: `Thread.sleep(1000)` בתוך הלולאה. זה חוסך מעבד, אבל המנעול עדיין לא משוחרר, ואין שום הבטחה שאחרי שנייה התנאי יתקיים." },
        { t: "p", x: "מה שצריך: מנגנון מסביבת הריצה שמעביר ת׳רד ל-Blocked **עד שמשהו משתנה באובייקט**, ובאותו רגע **משחרר את המנעול**." },
      ],
    },
    {
      t: "wait / notifyAll",
      lead: "`o.wait()`: אני משחרר את המנעול של o, ונרדם עד שמישהו יודיע שמשהו השתנה. `o.notifyAll()`: מעירים את כל מי שישן על o. מי שמתעורר צריך קודם לתפוס שוב את המנעול, ואז לבדוק שוב את התנאי.",
      analogy: "בתור לרופא: במקום לעמוד ליד הדלת ולדפוק כל שנייה, יושבים בחדר ההמתנה (wait). כשהרופא מתפנה, הוא קורא לכולם (notifyAll), וכל אחד בודק אם זה התור שלו.",
      terms: [["o.wait()", "שחרר את o והירדם"], ["o.notify()", "הער ת׳רד אחד שרירותי"], ["o.notifyAll()", "הער את כולם"]],
      blocks: [
        { t: "code", title: "BoundedQueue, protocol A (on this)", lang: "java", src: String.raw`public synchronized void add(T obj) throws InterruptedException {
    while (lst.size() == capacity)
        this.wait();
    lst.add(obj);
    this.notifyAll();
}
public synchronized T remove() throws InterruptedException {
    while (lst.size() == 0)
        this.wait();
    T ret = lst.remove(0);
    this.notifyAll();
    return ret;
}`, notes: { 2: "בודקים את תנאי ההתחלה. כל עוד הוא לא מתקיים, ממתינים.", 3: "`wait` משחרר את המנעול של this (כך ש-remove יכול לרוץ) ומעביר ל-Blocked. כשמתעוררים, תופסים שוב את המנעול לפני שממשיכים.", 5: "שינינו את האובייקט. אולי מישהו חיכה לזה (למשל remove שחיכה לתור לא ריק). מעירים את כולם.", 8: "`while`, לא `if`. בנושא הבא נראה למה." } },
        { t: "p", x: "אפשר לקרוא ל-wait/notify **רק** כשמחזיקים את המנעול של אותו אובייקט. בפועל המתודות האלה מוגדרות במחלקה `Object`, וכל אובייקט מחזיק רשימה של ת׳רדים שממתינים לשינוי בו." },
        { t: "code", title: "the general pattern", lang: "java", src: String.raw`synchronized (o) {
    while (!checkPreCond())
        o.wait();
    // code which changes the state
    o.notifyAll();
}`, notes: { 1: "ההבדל בין פרוטוקול א, ב ו-ג הוא רק מי זה o: `this` (סנכרון מלא), אובייקט נעילה של חלק (`lockX`, `lockY` בנקודה עם גבולות), או אובייקט שמייצג כמה אובייקטים (`lockL1L2`)." } },
        { t: "exam", x: "מבחן 2024 מועד ב: לממש Barrier (סכר). כל ת׳רד שמסיים שלב קורא ל-`await()`: מגדילים מונה, ואם עוד לא כולם הגיעו, `wait()`. האחרון מאפס את המונה ועושה `notifyAll()`. בדיוק התבנית הזו." },
      ],
    },
    {
      t: "שלוש טעויות קלאסיות עם wait/notify",
      lead: "התבנית `synchronized { while (!cond) wait(); act; notifyAll(); }` נראית מסורבלת, אבל כל חלק בה שם בגלל באג. אם מוותרים על אחד, מקבלים אחת משתי בעיות: ביצוע כשהתנאי לא מתקיים, או המתנה לשווא.",
      blocks: [
        { t: "h", x: "1. if במקום while" },
        { t: "p", x: "תור ריק. T2 ו-T3 קוראים ל-remove ונרדמים. T1 מוסיף איבר אחד ועושה notifyAll. שניהם מתעוררים. T2 תופס ראשון את המנעול ומוציא את האיבר. T3 תופס אחריו, ועם `if` הוא **לא בודק שוב**, ומנסה להוציא מתור ריק. **חייבים לבדוק את התנאי שוב אחרי ההמתנה.**" },
        { t: "h", x: "2. פיצול הסנכרון בין הבדיקה לפעולה" },
        { t: "code", title: "", lang: "java", src: String.raw`synchronized (this) { while (lst.size() == capacity) this.wait(); }
synchronized (this) { lst.add(obj); this.notifyAll(); }`, notes: { 1: "תור עם קיבולת 3 ובו 2 איברים. T1 ו-T2 שניהם עוברים את הבדיקה (יש מקום), ויוצאים מהבלוק.", 2: "שניהם מוסיפים: עכשיו 4 איברים בתור בגודל 3. **הבדיקה והפעולה חייבות להיות באותו בלוק מסונכרן.**" } },
        { t: "h", x: "3. notify במקום notifyAll" },
        { t: "p", x: "תור בקיבולת 1. ממתינים עליו גם ת׳רדים שרוצים להוסיף וגם ת׳רדים שרוצים להוציא. notify מעיר אחד **שרירותי**. אם הוא מאותו ״סוג״ כמו המעיר, הוא יבדוק, יגלה שהתנאי שלו לא מתקיים, ויחזור לישון. ומי שבאמת יכול להתקדם ממשיך לישון. **notify בטוח רק אם כל הממתינים מחכים לאותו תנאי** (כמו בסמפור)." },
        { t: "check", q: "למה בפתרון הרשמי של Barrier מספיק `if (iDone < threadsNum) this.wait();` ולא while?", a: "שאלה טובה: מבחינת ההרצאה, while היה בטוח יותר. שם זה עובד כי רק הת׳רד האחרון קורא ל-notifyAll, ובאותו רגע כל הממתינים באמת צריכים להמשיך. אבל wait יכול להתעורר גם ״סתם״ (spurious wakeup), ולכן בקוד אמיתי עדיף while." },
      ],
    },
    {
      t: "Semaphore ו-FairSemaphore",
      lead: "synchronized מוגבל: נועל ומשחרר רק בגבולות בלוק, אי אפשר ״לנסות״ לנעול, רק ת׳רד אחד בפנים, ואין הוגנות. סמפור, שבנוי מ-wait/notify, פותר את ארבעתם.",
      terms: [["acquire", "lock"], ["release", "unlock"], ["tryAcquire", "נסה, ואם לא, חזור עם false"], ["permits", "כמה ת׳רדים יכולים להיות בפנים יחד"]],
      blocks: [
        { t: "code", title: "Semaphore", lang: "java", src: String.raw`class Semaphore {
    protected final int permits;   // how many threads can work together
    protected int free;            // how many places are left now
    Semaphore(int permits) { this.permits = permits; this.free = permits; }
    public synchronized void acquire() throws InterruptedException {
        while (free <= 0) wait();
        free--;
    }
    public synchronized boolean tryAcquire() {
        if (free <= 0) return false;
        free--;
        return true;
    }
    public synchronized void release() {
        if (free < permits) free++;
        notify();
    }
}`, notes: { 6: "אם אין מקום, נרדמים. זה ה-lock הדינמי: אפשר לקרוא לו בכל מקום בקוד, לא רק בתחילת בלוק.", 9: "״לנסות לנעול״: אם אי אפשר, לא נחסמים. חוזרים מיד וממשיכים לעשות משהו אחר.", 16: "`notify` ולא notifyAll: כל הממתינים מחכים לאותו תנאי (`free > 0`), ולכן מספיק להעיר אחד." } },
        { t: "p", x: "שימוש: `sem.acquire(); val++; val++; sem.release();` עם `new Semaphore(1)` מתנהג כמו synchronized. עם `Semaphore(3)` שלושה ת׳רדים יכולים להיות בפנים בו־זמנית." },
        { t: "h", x: "FairSemaphore: מי שחיכה הכי הרבה, נכנס ראשון" },
        { t: "code", title: "", lang: "java", src: String.raw`public synchronized void acquire() throws InterruptedException {
    waitingForLockThreads.add(Thread.currentThread());
    while (free <= 0 || waitingForLockThreads.get(0) != Thread.currentThread())
        wait();
    free--;
    waitingForLockThreads.remove(0);
    if (free > 0) notifyAll();
}
public synchronized void release() {
    if (free < permits) free++;
    notifyAll();
}`, notes: { 2: "נכנסים לסוף התור.", 3: "מחכים לא רק שיהיה מקום, אלא גם שנהיה **ראשונים בתור**.", 7: "אם יש עוד מקום, מעירים את כולם כדי שהבא בתור ייכנס.", 11: "כאן חייבים notifyAll: התנאי שונה לכל ת׳רד (״אני הראשון״). notify עלול להעיר את השני בתור, שיחזור לישון, והראשון לא יתעורר." } },
      ],
    },
    {
      t: "Reader-Writer",
      lead: "הרבה ת׳רדים יכולים לקרוא יחד בלי בעיה. כתיבה צריכה בלעדיות: אף קורא ואף כותב אחר. התבנית מפרידה את ״מתי מותר להיכנס״ (allowRead / allowWrite) מהעבודה עצמה (doRead / doWrite).",
      blocks: [
        { t: "code", title: "ReaderWriter", lang: "java", src: String.raw`int activeReaders = 0, activeWriters = 0;
public void read()  { beforeRead();  doRead();  afterRead();  }
public void write() { beforeWrite(); doWrite(); afterWrite(); }

protected synchronized void beforeRead() throws InterruptedException {
    while (!allowRead()) wait();
    activeReaders++;
}
protected synchronized void afterRead() { activeReaders--; notifyAll(); }
protected synchronized void beforeWrite() throws InterruptedException {
    while (!allowWrite()) wait();
    activeWriters++;
}
protected synchronized void afterWrite() { activeWriters--; notifyAll(); }

protected boolean allowRead()  { return activeWriters == 0; }
protected boolean allowWrite() { return activeWriters == 0 && activeReaders == 0; }`, notes: { 2: "doRead עצמה **לא** מסונכרנת. רק הכניסה והיציאה. כך כמה קוראים עובדים במקביל.", 16: "קורא נכנס אם אין כותב פעיל.", 17: "כותב נכנס רק אם אין אף אחד." } },
        { t: "p", x: "**חיסרון**: אם תמיד יש קורא כלשהו בפנים, הכותב לעולם לא ייכנס, גם אם הגיע לפני רוב הקוראים. יש יתרון מובהק לקוראים. הפתרון: לספור גם ממתינים (`waitingWriters`, `waitingReaders`) ולשקלל אותם ב-allowRead, למשל `activeWriters == 0 && waitingReaders > waitingWriters`." },
        { t: "note", x: "בגרסה האחרונה בשקף יש באגים: `waitingWriters--; activeWrites++;` נמצאים **בתוך** לולאת ה-while (צריך אחריה), ו-`activeWrites` במקום `activeWriters`." },
      ],
    },
    {
      t: "Cancellation: איך עוצרים ת׳רד",
      lead: "`stop()` אסור: הוא עוצר את הת׳רד באמצע, ועלול להשאיר אובייקטים במצב שבור. הדרך הנכונה: להודיע לת׳רד (`interrupt`), והוא בודק את זה ומסיים בצורה מסודרת.",
      blocks: [
        { t: "code", title: "Producer / Consumer", lang: "java", src: String.raw`class Producer<T> implements Runnable {
    public void run() {
        while (!Thread.currentThread().isInterrupted())
            blockingQ.add(produce());
    }
}
// main:
tProducer.start(); tConsumer.start();
...
tProducer.interrupt();
tConsumer.interrupt();`, notes: { 3: "בכל סיבוב בודקים אם ביקשו מאיתנו לעצור.", 10: "רק מסמנים לת׳רד שמומלץ לעצור." } },
        { t: "p", x: "בעיה: מה אם ה-Consumer ישן בתוך `wait()` כי התור ריק? הוא לא יגיע לבדיקה. בשביל זה הסביבה מספקת שירות: `interrupt()` על ת׳רד שישן ב-wait, sleep או join **מעיר אותו** וזורק `InterruptedException`." },
        { t: "code", title: "handling InterruptedException", lang: "java", src: String.raw`public synchronized void add(T obj) {
    try {
        while (lst.size() == capacity) this.wait();
        lst.add(obj);
        this.notifyAll();
    } catch (InterruptedException e) {
        // closing actions
        Thread.currentThread().interrupt();
    }
}`, notes: { 8: "חשוב: כשנזרקת InterruptedException, הדגל `isInterrupted` **מתאפס** ל-false. אם לא נדליק אותו שוב, הלולאה ב-run לא תדע שצריך לעצור, ותמשיך לנצח." } },
        { t: "check", q: "כתבתם `catch (InterruptedException e) {}` ריק בתוך add. מה יקרה כשתקראו ל-`tProducer.interrupt()` בזמן שהוא ממתין?", a: "הוא יתעורר, החריגה תיבלע, הדגל כבר איפס את עצמו, ו-run יחזור ללולאה כאילו כלום. הת׳רד לא ייעצר." },
      ],
    },
    {
      t: "Liveness: Deadlock, Livelock ו-Starvation",
      lead: "בטיחות אומרת שלא קורה שום דבר רע. Liveness אומרת שבסוף קורה משהו טוב: הת׳רדים מתקדמים. מערכת יכולה להיות בטוחה לגמרי ולא לזוז.",
      terms: [["Throughput", "פעולות ליחידת זמן"], ["Latency", "זמן מבקשה לביצוע"], ["Scalability", "כמה משתפר כשמוסיפים משאבים"]],
      blocks: [
        { t: "p", x: "מדדי ביצועים: **Throughput**, **Latency**, **Efficiency** (ביחס למשאבים) ו-**Scalability**. מה פוגע בהם? המתנה ל-I/O או לזמן מעבד, ובמערכת מקבילית גם סנכרון (Blocked על מנעול, או busy-wait ב-CAS) והמתנה לתנאי (wait)." },
        { t: "table", head: ["בעיה", "מה קורה", "פתרון"], rows: [["**Deadlock** (חבק)", "קבוצת ת׳רדים Blocked, וכל אחד מחכה למשהו שמחזיק רק ת׳רד אחר מהקבוצה", "Resource ordering (״דרך המלך״), נעילה של הכול באובייקט אחד, tryAcquire, או אופטימי"], ["**Livelock**", "כולם רצים ועובדים, אבל אף אחד לא מתקדם, כי הם מבטלים זה לזה את התנאים שוב ושוב (שני אנשים במסדרון)", "רנדומיות: `sleep` לזמן אקראי"], ["**Starvation**", "ת׳רד אחד תמיד מפסיד בתחרות על המנעול, כי synchronized לא הוגן", "מנגנון הוגן: FairSemaphore"]] },
        { t: "code", title: "the classic deadlock", lang: "java", src: String.raw`public void swap(Even other) {
    synchronized (this) {
        synchronized (other) {
            int tmp = other.val; other.val = val; val = tmp;
        }
    }
}
// T1: e1.swap(e2);   T2: e2.swap(e1);`, notes: { 2: "T1 תופס את e1. T2 תופס את e2.", 3: "T1 מחכה ל-e2, ו-T2 מחכה ל-e1. אף אחד לא ישחרר. בסימון של ההרצאה: `e1: <T1,[T2]>`, `e2: <T2,[T1]>`." } },
        { t: "code", title: "fix: resource ordering", lang: "java", src: String.raw`Object first  = System.identityHashCode(this) < System.identityHashCode(other) ? this : other;
Object second = (first == this) ? other : this;
synchronized (first) { synchronized (second) { /* swap */ } }`, notes: { 1: "סדר קבוע לפי מזהה ייחודי. שני הת׳רדים ינסו לתפוס **קודם את אותו אובייקט**, ולכן אחד מהם ייחסם לפני שתפס משהו, והמעגל לא נסגר." } },
        { t: "widget", name: "philosophers" },
        { t: "p", x: "**Deadlock של תנאי התחלה**: גם בלי מנעולים. במערכת טיהור מים, שני ת׳רדים מחכים כל אחד שהמיכל של השני יתפנה, ושני המיכלים מלאים. פתרון: לשבור סימטריה, למשל ת׳רד שבודק מדי פעם ו״שופך״ מים." },
        { t: "list", items: ["פילוסופים עם resource ordering: אין deadlock, אבל starvation עדיין אפשרי (synchronized לא הוגן). פתרון: FairSemaphore.", "פילוסופים עם tryAcquire על המזלג השני: אין deadlock, אבל livelock אפשרי (כולם מרימים, נכשלים, מניחים, וחוזר חלילה). פתרון: sleep אקראי."] },
        { t: "exam", x: "מבחן 2024 מועד ב: פילוסופים עם resource ordering, לפני ואחרי הוספת Barrier. הפתרון הרשמי: אין deadlock (resource ordering) ואין livelock בשני המקרים. Starvation אפשרי בקוד המקורי, אבל אחרי ה-Barrier לא, כי כולם ממתינים בסוף כל שלב, והחסום בהכרח יצליח לתפוס." },
      ],
    },
  ],
  mcq: [
    { q: "מה מחזירה `val.compareAndSet(3, 5)` אם val הוא 4?", o: ["true, ו-val הופך ל-5", "false, ו-val נשאר 4", "true, ו-val נשאר 4", "זורקת חריגה"], a: 1, why: "CAS מחליף רק אם הערך הנוכחי שווה לצפוי. 4 ≠ 3." },
    { q: "למה `while(!lock.compareAndSet(false,true));` אינו lock-free?", o: ["כי הוא משתמש ב-synchronized", "כי אם הת׳רד שתפס נעצר, כל האחרים תקועים בלולאה", "כי CAS לא אטומי", "הוא כן lock-free"], a: 1, why: "זה spin-lock. ב-lock-free אמיתי, עצירה של ת׳רד אחד לא מונעת מאחרים להתקדם." },
    { q: "מה `o.wait()` עושה עם המנעול של o?", o: ["מחזיק אותו", "משחרר אותו ותופס מחדש כשמתעוררים", "משחרר אותו לתמיד", "לא קשור למנעול"], a: 1, why: "זה כל העניין: בזמן ההמתנה ת׳רדים אחרים צריכים להיכנס ולשנות את האובייקט." },
    { q: "למה בודקים את התנאי ב-while ולא ב-if לפני wait?", o: ["בשביל ביצועים", "כי אחרי שמתעוררים, ת׳רד אחר אולי כבר ״לקח״ את מה שחיכינו לו", "כי Java דורשת", "כי if לא עובד עם synchronized"], a: 1, why: "notifyAll מעיר כמה, ורק אחד מקבל את האיבר. השאר צריכים לבדוק שוב." },
    { q: "מתי מותר notify במקום notifyAll?", o: ["תמיד", "אף פעם", "כשכל הממתינים מחכים לאותו תנאי, וכל אחד מהם יכול להתקדם", "רק בסמפור הוגן"], a: 2, why: "אחרת notify עלול להעיר ת׳רד שהתנאי שלו לא מתקיים, והוא יחזור לישון בזמן שמישהו אחר יכול היה להתקדם." },
    { q: "T1: `e1.swap(e2)`, T2: `e2.swap(e1)`, כש-swap נועל this ואז other. מה הבעיה האפשרית?", o: ["Livelock", "Starvation", "Deadlock", "אין בעיה"], a: 2, why: "כל אחד מחזיק מנעול אחד ומחכה לשני. פתרון: resource ordering." },
    { q: "פילוסופים שמנסים tryAcquire על המזלג השני ומניחים את הראשון אם נכשלו. מה הסכנה?", o: ["Deadlock", "Livelock", "שום סכנה", "Double delete"], a: 1, why: "כולם עובדים (מרימים ומניחים), אבל ייתכן שאף אחד לא אוכל לעולם. רנדומיות שוברת את הסימטריה." },
    { q: "מה קורה לדגל interrupted כשנתפסת InterruptedException?", o: ["נשאר true", "מתאפס ל-false, ולכן צריך לקרוא שוב ל-interrupt אם רוצים להעביר את ההודעה", "הת׳רד נעצר", "נזרקת חריגה נוספת"], a: 1, why: "זו בדיוק הסיבה ל-`Thread.currentThread().interrupt()` בבלוק ה-catch." },
  ],
};
