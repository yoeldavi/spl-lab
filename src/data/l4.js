export default {
  n: 4,
  title: "ירושה, פולימורפיזם ו-vtable",
  sub: "is-a מול has-a, מחלקות אבסטרקטיות ב-C++, Rule of 3 בירושה, ואיך virtual ממומש בזיכרון. בסוף: Double Dispatch.",
  lecDesc: "איך C++ מממשת ירושה מרובה וממשקים, באיזה סדר נבנים ונהרסים חלקי אובייקט, ומה בדיוק קורה כשקוראים למתודה virtual.",
  file: "lecture-5a-2024.pdf",
  pdf: "assets/pdf/lectures/lecture-4.pdf",
  pages: "41–51",
  readings: ["Type Safety", "Resource Allocation and Ownership"],
  labIntro: "הנושא הזה מופיע במבחנים כ״הסבירו כיצד התוכנית יודעת לבצע את הקוד של המחלקה הנכונה, פרטו את כל שלבי החישוב״ (v-table), וכהרחבה של מחלקה קיימת בירושה תוך שמירה על Rule of 3. הקובץ נקרא lecture-5a, אבל לפי מספרי העמודים (41–51) הוא ההרצאה הרביעית.",
  topics: [
    {
      t: "יחסים בין טיפוסים: is-a, implemented-in-terms-of, has-a",
      lead: "בתכנות מונחה עצמים יש שלושה סוגי קשר בין מחלקות. סטודנט **הוא** אדם (ירושה). אדם **מממש** את היכולת ״לחיות״ (ממשק). לסטודנט **יש** תיק (שדה).",
      analogy: "רופא הוא אדם (is-a). הוא גם מחזיק רישיון לנהוג (מממש יכולת). ויש לו סטטוסקופ (has-a). את הסטטוסקופ אפשר להחליף בלי שהוא יפסיק להיות רופא.",
      terms: [["is-a", "ירושה: כל מה שאפשר לעשות עם Person אפשר לעשות עם Student"], ["is-implemented-in-terms-of", "מימוש ממשק / יכולת"], ["has-a", "Composition: שדה במחלקה"]],
      blocks: [
        { t: "def", h: "A is-a B", x: "כל מה שאפשר לעשות עם B אפשר לעשות גם עם A, אבל לא להפך. דוגמה: `Student is-a Person`. ב-Java: `extends`. ב-C++: `class Student : public Person`." },
        { t: "def", h: "A is-implemented-in-terms-of B", x: "A מממש יכולת שמתוארת ב-B. דוגמה: Person מממש Living ו-Loving, ו-Student מממש גם Learning. ב-Java: `implements`." },
        { t: "def", h: "A has-a B", x: "ל-A יש שדה מטיפוס B. דוגמה: `Student has-a Bag`. גם ב-Java וגם ב-C++ ממומש ב-**composition**." },
        { t: "code", title: "Java", lang: "java", src: String.raw`interface Living   { void live(); }
interface Loving   { void love(); }
interface Learning { void learn(); }
class Person implements Living, Loving { ... void live() {...} void love() {...} }
class Student extends Person implements Learning { ... void learn() {...} void live() {...} }`, notes: { 5: "ב-Java אפשר לרשת מחלקה אחת בלבד (`extends`), אבל לממש כמה ממשקים. Student גם דורס את `live`." } },
        { t: "check", q: "Car ו-Engine: איזה יחס? ו-Car ו-Vehicle?", a: "Car has-a Engine (שדה). Car is-a Vehicle (ירושה)." },
      ],
    },
    {
      t: "ממשקים ב-C++: מחלקות אבסטרקטיות וירושה מרובה",
      lead: "ב-C++ אין מילה `interface`. במקום זה יש ירושה מרובה: אפשר לרשת כמה מחלקות. ממשק הוא פשוט מחלקה שכל המתודות שלה וירטואליות טהורות (`= 0`), בלי שדות ובלי מימוש.",
      blocks: [
        { t: "code", title: "C++", lang: "cpp", src: String.raw`class Living   { public: virtual void live()  = 0; };
class Loving   { public: virtual void love()  = 0; };
class Learning { public: virtual void learn() = 0; };

class Person : public Living, public Loving {
    const int _id;
    string _name;
    void live() { ... }
    void love() { ... }
};
class Student : public Person, public Learning {
    Bag* _bag;
    vector<Book*> _books;
    const University& _univ;
    void learn() { ... }
    void live()  { ... }
};`, notes: {
          1: "`virtual ... = 0` היא **פונקציה וירטואלית טהורה**: אין לה מימוש. מחלקה עם פונקציה כזו היא אבסטרקטית, ואי אפשר ליצור ממנה אובייקט.",
          5: "Person יורשת משתי מחלקות. מבחינה תחבירית אין הבדל בין ״ירושה״ ל״מימוש ממשק״ ב-C++.",
          11: "**המוסכמה של הקורס**: מחלקת האב הראשונה היא יחס ה-is-a, וכל השאר הן ממשקים (מחלקות אבסטרקטיות בלי שדות ובלי מימוש).",
        } },
        { t: "note", x: "ב-C++ אין הבחנה תחבירית בין ירושה (is-a) למימוש יכולת. המוסכמה שלמעלה היא החלטה עיצובית שלנו, כדי שהקוד יישאר קריא ויתנהג כמו ב-Java." },
        { t: "trap", w: "ירושה מרובה ב-C++ היא בדיוק כמו implements ב-Java.", r: "ב-C++ אפשר לרשת כמה מחלקות **עם שדות ומימוש**, וזה מסבך מאוד (למשל אותו שדה שמגיע משני אבות). לכן נוהגים לרשת מחלקה ״אמיתית״ אחת, וכל השאר אבסטרקטיות לגמרי." },
      ],
    },
    {
      t: "מבנה, אתחול והריסה של אובייקט יורש",
      lead: "אובייקט של Student הוא בעצם Person, ואחריו Learning, ואחריו השדות של Student, ברצף. האתחול הולך באותו סדר, מהאב הראשון לבן. ההריסה הולכת בסדר ההפוך.",
      analogy: "בונים בית: יסודות (מחלקת האב), קירות, ואז ריהוט (מחלקת הבן). כשהורסים, קודם מוציאים את הריהוט ורק בסוף שוברים יסודות.",
      flow: ["**מבנה**: האב הראשון, האב השני, ..., האב האחרון, ואז השדות של הבן. הכול רקורסיבי.", "**אתחול**: אתחול אוטומטי של האב הראשון, השני, ..., האחרון, ואז של הבן. לבנאי ספציפי של אב קוראים ברשימת האתחול.", "**הריסה**: הבן, ואז האב האחרון, ..., והאב הראשון."],
      blocks: [
        { t: "code", title: "calling a specific parent constructor", lang: "cpp", src: String.raw`Person(int id, const string& name) : _id(id), _name(name) {}

Student(int id, const string& name, Bag* bag, const University& univ)
    : Person(id, name), _bag(bag), _univ(univ)
{
    _books.push_back(new Infi());
    _books.push_back(new Algo());
}`, notes: { 4: "`Person(id, name)` ברשימת האתחול בונה את ״חלק ה-Person״ של הסטודנט. אם לא כותבים את זה, הקומפיילר יקרא לבנאי הריק של Person, ואם אין כזה, זו שגיאת קומפילציה. שימו לב ש-`_id` הוא `private` ב-Person, ולכן Student לא יכול לאתחל אותו ישירות." } },
        { t: "check", q: "מחלקה C יורשת מ-B, ו-B יורשת מ-A. באיזה סדר ירוצו הדיסטרקטורים כשאובייקט של C נמחק?", a: "~C, אחריו ~B, ובסוף ~A. בדיוק הפוך מסדר הבנייה (A, B, C)." },
      ],
    },
    {
      t: "העתקה והשמה במחלקה יורשת",
      lead: "ברירת המחדל עושה את הדבר הנכון: מעתיקה כל אב עם הבנאי המעתיק שלו, ואז את השדות של הבן. אבל ברגע שמימשתם Copy Constructor או operator= בבן, אתם אחראים לקרוא גם לגרסה של האב, אחרת חלק ה-Person לא יועתק.",
      blocks: [
        { t: "code", title: "Rule of 3 in a derived class", lang: "cpp", src: String.raw`Student(const Student& other)
    : Person(other), _bag(other._bag->clone()), _univ(other._univ)
{ ... }

Student& operator=(const Student& other) {
    if (this != &other) {
        Person::operator=(other);
        delete _bag;
        _bag = other._bag->clone();
        ...
    }
    return *this;
}

virtual ~Student() {
    delete _bag;
    ...
}`, notes: {
          2: "`Person(other)`: קריאה מפורשת לבנאי המעתיק של האב. אפשר להעביר Student במקום Person כי Student is-a Person. בלי השורה הזו נקרא הבנאי **הריק** של Person, וה-id והשם לא יועתקו. (בשקף כתוב `_univ(univ)`, אבל צריך `_univ(other._univ)`.)",
          7: "קריאה מפורשת לאופרטור ההשמה של האב. (בשקף יש שגיאת הקלדה: `operatror`.)",
          15: "הדיסטרקטור מנקה רק את מה שהבן הוסיף. אחריו ירוץ אוטומטית הדיסטרקטור של Person. `virtual` כאן קריטי, ונראה למה בנושא הבא.",
        } },
        { t: "note", x: "ב-Rule of 5, כשמעבירים את `other` לבנאי ה-move של האב, צריך `Person(std::move(other))`. בתוך הפונקציה `other` הוא שם, ולכן כבר לא r-value." },
        { t: "check", q: "מימשתם Copy Constructor ב-Student ושכחתם לכתוב `Person(other)` ברשימת האתחול. מה יהיה ה-id של העותק?", a: "מה שהבנאי הריק של Person נותן לו (או שגיאת קומפילציה אם אין בנאי ריק). חלק ה-Person לא יועתק מהמקור." },
      ],
    },
    {
      t: "Binding: מתי מוחלט איזו פונקציה תרוץ",
      lead: "קריאה לפונקציה מתורגמת ל-`pc = כתובת`. השאלה היא מתי יודעים את הכתובת: בזמן קומפילציה (static binding), או רק בזמן ריצה לפי הטיפוס האמיתי של האובייקט (dynamic binding). פולימורפיזם דורש את השני.",
      terms: [["Static binding", "נקבע בזמן קומפילציה לפי טיפוס המשתנה"], ["Dynamic binding", "נקבע בזמן ריצה לפי טיפוס האובייקט"], ["virtual", "בקשה ל-dynamic binding"]],
      blocks: [
        { t: "p", x: "ב-**Java** ה-binding תמיד דינמי. ב-**C++** המתכנת קובע לכל פונקציה, ו**ברירת המחדל היא סטטי**. המילה `virtual` מבקשת שהקריאות יתורגמו בזמן ריצה." },
        { t: "widget", name: "vtable" },
        { t: "list", items: ["תכונת ה-`virtual` **עוברת בירושה**: אם F וירטואלית באב, היא וירטואלית גם בבן.", "פונקציה אבסטרקטית (`= 0`) **חייבת** להיות וירטואלית: אין לה מימוש, אז אי אפשר לתרגם אליה קריאה בזמן קומפילציה.", "**הדיסטרקטור צריך להיות וירטואלי** בכל מחלקה שיורשים ממנה."] },
        { t: "code", title: "why the destructor must be virtual", lang: "cpp", src: String.raw`Person* p;
p = new Student(...);
delete p;`, notes: { 3: "אם `~Person` לא virtual, ה-binding סטטי לפי הטיפוס `Person*`, ולכן ירוץ רק `~Person`. הדיסטרקטור של Student לא ירוץ, והתיק והספרים ידלפו. עם `virtual ~Person()`, ירוץ `~Student` ואחריו אוטומטית `~Person`." } },
        { t: "trap", w: "`virtual` צריך לכתוב רק במחלקת הבן, שם דורסים את הפונקציה.", r: "מה שקובע הוא מחלקת האב, כי הקריאה נעשית דרך מצביע מטיפוס האב. אם F לא virtual ב-A, קריאה דרך `A*` תמיד תגיע ל-A::F." },
      ],
    },
    {
      t: "איך virtual ממומש: v-table",
      lead: "לכל מחלקה עם מתודות וירטואליות הקומפיילר בונה טבלה עם כתובות המימושים שלה. כל אובייקט מקבל תא נסתר בתחילתו (vptr) שמצביע לטבלה של המחלקה האמיתית שלו. קריאה וירטואלית = לך לאובייקט, משם לטבלה, משם לכתובת.",
      analogy: "כל עובד מחזיק כרטיס עם מספר הטלפון של המחלקה שלו. כשמישהו צריך שירות, הוא לא מנחש למי להתקשר לפי התואר הכללי ״עובד״. הוא מסתכל על הכרטיס של העובד הספציפי.",
      blocks: [
        { t: "code", title: "v-tables from the lecture", lang: "txt", src: String.raw`Person  v-table @100: [ live=7000, love=4000 ]
Student v-table @200: [ live=8000, love=4000, learn=9000 ]`, notes: { 1: "המימוש של `live` ב-Person יושב בכתובת 7000, ו-`love` ב-4000.", 2: "Student דורס את `live` (8000), **יורש** את `love` (אותה כתובת 4000, אותו קוד), ומוסיף את `learn`. הסדר של המתודות המשותפות זהה בשתי הטבלאות. זה מה שמאפשר את ה״נוסחה״." } },
        { t: "steps", items: ["כל אובייקט של מחלקה עם v-table מכיל **תא נוסף בתחילתו**, ה-vptr, עם הכתובת של הטבלה.", "התא הזה מאותחל ב-`new`/`push` לפי **הטיפוס בזמן ריצה** (`new Student` → 200).", "`p->live()` מתורגמת ל-`pc = *((*p) + 0)`: קוראים את ה-vptr מהאובייקט, ניגשים לתא 0 בטבלה (live היא הראשונה), וקופצים לכתובת שם.", "הנוסחה זהה לכל אובייקט, והיא ידועה בזמן קומפילציה. רק **התוצאה** שלה תלויה באובייקט."] },
        { t: "table", head: ["מחיר", "למה"], rows: [["**זיכרון**", "הטבלאות עצמן, ועוד תא בכל אובייקט"], ["**זמן**", "שתי גישות נוספות לזיכרון בכל קריאה (vptr ← טבלה ← כתובת)"]] },
        { t: "exam", x: "במבחן יולי 2024 נשאלתם: ״הסבירו כיצד יודעת התוכנית לבצע את הקוד של Rectangle כאשר מבוצע `shp->GetName()`. פרטו את כל שלבי החישוב״. התשובה היא בדיוק ארבעת השלבים למעלה, עם הכתובות מהשאלה." },
        { t: "check", q: "`Person* p = new Student(...); p->love();` לאיזו כתובת נקפוץ, ובאיזה מסלול?", a: "ה-vptr של האובייקט מצביע ל-200 (הטבלה של Student). love בתא 1 שם: 4000. כלומר המימוש של Person, כי Student לא דרס את love. המסלול: p ← האובייקט ← vptr=200 ← תא 1 ← pc=4000." },
      ],
    },
    {
      t: "Double Dispatch",
      lead: "יש 2 סוגי מדפסות ו-2 סוגי מסמכים, וקוד אחר לכל שילוב. virtual פותר את הבחירה לפי סוג המדפסת, אבל לא לפי סוג המסמך, כי העמסת פונקציות (overloading) נקבעת בזמן קומפילציה. הפתרון: להפעיל את מנגנון ה-virtual פעמיים.",
      analogy: "לשאול ״מה אתה?״ זה לא אלגנטי. במקום זה, המדפסת אומרת למסמך ״תדפיס את עצמך עליי״, והמסמך, שיודע בדיוק מה הוא, קורא בחזרה לגרסה הנכונה של המדפסת.",
      blocks: [
        { t: "h", x: "אפשרות א: לבדוק טיפוס בזמן ריצה" },
        { t: "code", title: "dynamic_cast inside print (works, but...)", lang: "cpp", src: String.raw`class HP : public Printer {
    virtual void print(const Doc& doc) {
        if (dynamic_cast<const PDF*>(&doc))  { /* HP-PDF */ }
        if (dynamic_cast<const Word*>(&doc)) { /* HP-Word */ }
    }
};`, notes: { 3: "החיסרון: בכל פעם שמוסיפים סוג מסמך חדש, צריך להיכנס לקוד של **כל** המדפסות, להוסיף if, לקמפל מחדש ולהריץ טסטים. (בשקף כתוב `dynamic_cast<PDF*>(doc)` על reference; התחביר הנכון הוא עם `&doc` ו-const.)" } },
        { t: "h", x: "אפשרות ב: overloading לכל סוג מסמך (לא עובד לבד)" },
        { t: "p", x: "מוסיפים ל-Printer את `print(const PDF&)` ו-`print(const Word&)`. הבעיה: בקריאה `hp->print(*pdf)` כש-`pdf` הוא `Doc*`, הקומפיילר בוחר **איזו חתימה** לפי הטיפוס בזמן קומפילציה, `Doc`. ה-v-table רק בוחר את המחלקה (HP), לא את החתימה. נגיע ל-`HP::print(const Doc&)`." },
        { t: "h", x: "הפתרון: להפעיל שוב את המנגנון, על הפרמטר" },
        { t: "code", title: "double dispatch", lang: "cpp", src: String.raw`class Doc  { public: virtual void printMe(Printer& p) const = 0; };
class PDF  : public Doc { void printMe(Printer& p) const { p.print(*this); } };
class Word : public Doc { void printMe(Printer& p) const { p.print(*this); } };

class HP : public Printer {
    void print(const Doc& doc)   { doc.printMe(*this); }
    void print(const PDF& pdf)   { /* HP-PDF code */ }
    void print(const Word& word) { /* HP-Word code */ }
};
// hp->print(*pdf):  HP::print(Doc&) -> PDF::printMe -> HP::print(PDF&)`, notes: {
          2: "בתוך PDF, הטיפוס של `*this` ידוע בזמן קומפילציה: `const PDF&`. לכן `p.print(*this)` בוחר את החתימה עם PDF. ו-`p` נבחר דינמית לפי סוג המדפסת.",
          6: "**dispatch ראשון**: `hp->print(...)` עובר דרך ה-v-table של HP. הגענו לגרסת ה-Doc, ומיד קוראים ל-`printMe` של המסמך.",
          7: "**dispatch שני**: `printMe` היא virtual, ולכן רצה הגרסה של PDF, שקוראת חזרה ל-HP עם החתימה הספציפית. הגענו לקוד HP-PDF.",
        } },
        { t: "note", x: "בשקף `printMe` מקבל `const Printer&` ו-`print` לא מוגדרת const. בפועל זה לא יתקמפל (אי אפשר לקרוא למתודה לא-const דרך reference ל-const). בקוד למעלה הוסרו ה-const מהמדפסת." },
        { t: "check", q: "מוסיפים מדפסת חדשה, Canon. מה צריך לשנות?", a: "לכתוב את המחלקה Canon עם שלוש גרסאות `print` (Doc, PDF, Word). אין צורך לגעת במחלקות המסמכים או במדפסות האחרות. (ומסמך חדש? צריך להוסיף חתימה ל-Printer ולממש אותה בכל מדפסת. הוספת מתודה, לא שינוי של קוד קיים.)" },
      ],
    },
  ],
  mcq: [
    { q: "מה ברירת המחדל של binding ב-C++?", o: ["דינמי, כמו ב-Java", "סטטי, אלא אם הפונקציה virtual", "תלוי בקומפיילר", "דינמי רק במחלקות אבסטרקטיות"], a: 1, why: "ב-C++ צריך לבקש dynamic binding במפורש עם virtual. ב-Java זה תמיד דינמי." },
    { q: "`A* a = new B(); a->F();` כש-F **לא** virtual ב-A אבל מוגדרת מחדש ב-B. מה ירוץ?", o: ["B::F", "A::F", "שגיאת קומפילציה", "תלוי בזמן ריצה"], a: 1, why: "static binding לפי טיפוס המשתנה, A*." },
    { q: "למה דיסטרקטור של מחלקת בסיס צריך להיות virtual?", o: ["כדי שאפשר יהיה לרשת ממנה", "כדי ש-`delete` דרך מצביע לבסיס יפעיל גם את הדיסטרקטור של הבן", "כדי שהוא ירוץ מהר יותר", "זה לא נחוץ"], a: 1, why: "בלי virtual, `delete p` כש-p הוא `Person*` יריץ רק את ~Person, והמשאבים של הבן ידלפו." },
    { q: "איפה נמצא ה-vptr?", o: ["בתחילת כל אובייקט של מחלקה עם מתודות וירטואליות", "בתוך ה-v-table", "ברגיסטר מיוחד", "במחסנית של main"], a: 0, why: "כל מופע כולל תא נוסף בתחילתו שמצביע לטבלה של המחלקה בזמן ריצה." },
    { q: "Student לא דורס את love של Person. מה יש בתא של love ב-v-table של Student?", o: ["כתובת ריקה", "הכתובת של Person::love", "שגיאה", "כתובת של עותק חדש של הקוד"], a: 1, why: "Student יורש את המימוש, ולכן אותה כתובת (4000 בדוגמה)." },
    { q: "באיזה סדר נבנה `class Student : public Person, public Learning`?", o: ["Student, Person, Learning", "Learning, Person, Student", "Person, Learning, Student", "Person, Student, Learning"], a: 2, why: "האבות לפי סדר ההצהרה, ורק בסוף הבן. ההריסה בסדר הפוך." },
    { q: "למה Double Dispatch נחוץ?", o: ["כי virtual לא עובד ב-C++", "כי בחירת חתימה (overload) לפי סוג הפרמטר נעשית בזמן קומפילציה", "כדי לחסוך זיכרון", "כי אסור להשתמש ב-dynamic_cast"], a: 1, why: "ה-v-table בוחר מחלקה לפי האובייקט, אבל איזו חתימה נקבע לפי הטיפוס הסטטי של הארגומנט. לכן ״מקפיצים״ את הקריאה דרך מתודה וירטואלית של הפרמטר." },
    { q: "מימשתם operator= ב-Student. מה חסר אם לא כתבתם `Person::operator=(other)`?", o: ["כלום", "השדות שהגיעו מ-Person לא יקבלו את הערכים של other", "יהיה Double delete", "שגיאת קומפילציה"], a: 1, why: "ברגע שמממשים בעצמכם, ברירת המחדל שקוראת לאבות לא רצה. צריך לקרוא לאב במפורש." },
  ],
};
