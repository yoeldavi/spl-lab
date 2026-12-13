const A = "assets/pdf/exams/exam-2024-a.pdf", B = "assets/pdf/exams/exam-2024-b.pdf", C = "assets/pdf/exams/exam-2024-c.pdf";

export const EXAMS = [
  // ===================== Lecture 3 =====================
  {
    id: "24a-1ab", lec: 3, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 1 א–ב", pts: "25 נק׳",
    title: "BinaryTree: מ-Java ל-C++, ו-Rule of 5",
    q: [
      { t: "p", x: "נתונה המחלקה `BinaryTree<T>` ב-Java (עץ חיפוש בינארי עם `insert`). **(א)** השלימו מימוש בסיסי ב-C++ (10 נק׳). אפשר להניח שב-T ממומשים כל האופרטורים (`==`, `>` וכו׳). **(ב)** השלימו את המחלקה לפי Rule of 5 (15 נק׳). אפשר לממש הכול בתוך המחלקה ולהוסיף פונקציות עזר." },
      { t: "code", title: "Java", lang: "java", src: String.raw`class BinaryTree<T extends Comparable<T>> {
    private T data;
    private BinaryTree<T> left;
    private BinaryTree<T> right;
    BinaryTree(T data) { this.data = data; this.left = null; this.right = null; }
    BinaryTree(T data, BinaryTree left, BinaryTree right) { ... }
    public T getData() { return data; }
    public BinaryTree<T> getLeft() { return left; }
    public BinaryTree<T> getRight() { return right; }
    public void insert(T data) {
        if (this.data.compareTo(data) == 0) return;
        if (this.data.compareTo(data) > 0) {
            if (left == null) left = new BinaryTree<T>(data); else left.insert(data);
        } else {
            if (right == null) right = new BinaryTree<T>(data); else right.insert(data);
        }
    }
}` },
    ],
    sol: [
      { t: "p", x: "**ההחלטה המרכזית**: ב-Java שדה מטיפוס אובייקט הוא כתובת. ב-C++ אי אפשר שעץ יכיל ״עץ שלם״ כשדה (גודל אינסופי), ולכן `left` ו-`right` הם **מצביעים**. וברגע שיש מצביעים שהמחלקה אחראית עליהם, חייבים Rule of 5." },
      { t: "code", title: "official solution", lang: "cpp", src: String.raw`template <typename T>
class BinaryTree {
private:
    T data;
    BinaryTree<T>* left;
    BinaryTree<T>* right;
    void clean() {
        if (left != nullptr)  { delete left;  left = nullptr; }
        if (right != nullptr) { delete right; right = nullptr; }
    }
    void copy(const BinaryTree& other) {
        left  = (other.left  == nullptr) ? nullptr : new BinaryTree<T>(*(other.left));
        right = (other.right == nullptr) ? nullptr : new BinaryTree<T>(*(other.right));
    }
public:
    BinaryTree(T d) : data(d), left(nullptr), right(nullptr) {}
    BinaryTree(T d, BinaryTree<T>* l, BinaryTree<T>* r) : data(d), left(l), right(r) {}
    BinaryTree(const BinaryTree<T>& other) : data(other.data) { copy(other); }
    ~BinaryTree() { clean(); }
    BinaryTree<T>& operator=(const BinaryTree<T>& other) {
        if (this != &other) { data = other.data; clean(); copy(other); }
        return *this;
    }
    BinaryTree(BinaryTree<T>&& other) : data(other.data), left(other.left), right(other.right) {
        other.left = nullptr; other.right = nullptr;
    }
    BinaryTree<T>& operator=(BinaryTree<T>&& other) {
        if (this != &other) {
            data = other.data; clean();
            left = other.left; right = other.right;
            other.left = nullptr; other.right = nullptr;
        }
        return *this;
    }
    T getData() const { return data; }
    BinaryTree<T>& getLeft() const { return *left; }
    BinaryTree<T>& getRight() const { return *right; }
    void insert(T d) {
        if (data == d) return;
        if (data > d) { if (left == nullptr) left = new BinaryTree<T>(d); else left->insert(d); }
        else          { if (right == nullptr) right = new BinaryTree<T>(d); else right->insert(d); }
    }
};`, notes: {
        7: "פונקציית עזר לשחרור. `delete left` מפעיל את הדיסטרקטור של תת־העץ, שקורא ל-clean שלו: מחיקה רקורסיבית של כל העץ.",
        11: "פונקציית עזר להעתקה עמוקה. `new BinaryTree<T>(*(other.left))` קורא לבנאי המעתיק על תת־העץ, שקורא ל-copy שלו: העתקה רקורסיבית.",
        18: "Copy Constructor: data רגיל, והמצביעים דרך copy.",
        21: "Copy assignment: בדיקת self, שחרור הישן, העתקת החדש, `return *this`.",
        24: "Move constructor: לוקחים את המצביעים ומאפסים אצל other, כדי שהדיסטרקטור שלו לא ימחק אותם.",
        36: "getters מחזירים reference לתת־עץ שכבר קיים (כמו שלמדנו: getter של אובייקט מחזיר reference).",
      } },
      { t: "trap", w: "שדות `BinaryTree<T> left;` כמו ב-Java.", r: "זה לא מתקמפל: מחלקה לא יכולה להכיל שדה מהטיפוס של עצמה (הגודל היה אינסופי). חייבים מצביע." },
      { t: "tip", x: "התבנית `clean()` + `copy(other)` עובדת כמעט לכל שאלת Rule of 5: הדיסטרקטור = clean. Copy ctor = copy. Copy assign = self-check + clean + copy. Move = לקחת ולאפס." },
    ],
  },
  {
    id: "24a-1c", lec: 3, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 1 ג", pts: "10 נק׳",
    title: "ציור הזיכרון: עץ על המחסנית ועץ שמועבר by value",
    q: [
      { t: "p", x: "בהמשך לשאלה הקודמת, ציירו את תמונת הזיכרון בנקודה המסומנת:" },
      { t: "code", title: "", lang: "cpp", src: String.raw`{
    BinaryTree<int> t(1);
    t.insert(2);
    t.insert(3);
    f(BinaryTree<int>(1, new BinaryTree<int>(2), new BinaryTree<int>(3)));
}
void f(BinaryTree<int> t) {
    // @@ Draw the memory at this point
}` },
    ],
    sol: [
      { t: "p", x: "בפתרון הרשמי מופיע רק מפתח הבדיקה. הנה התמונה המלאה, וההיגיון מאחוריה:" },
      { t: "steps", items: ["`t(1)` בבלוק הראשי: אובייקט שלם על **המחסנית**: `data=1, left=null, right=→A`.", "`insert(2)`: 2 > 1, ולכן `right = new BinaryTree(2)` ב-Heap (כתובת A): `{2, null, null}`.", "`insert(3)`: 3 > 1, יורדים ל-A. 3 > 2, ולכן `A.right = new BinaryTree(3)` (כתובת B): `{3, null, null}`. העץ הוא שרשרת ימנית, לא עץ מאוזן.", "הקריאה ל-f: `new BinaryTree(2)` (כתובת C) ו-`new BinaryTree(3)` (כתובת D) נוצרים ב-Heap. האובייקט `BinaryTree<int>(1, C, D)` הוא ערך זמני (r-value).", "הפרמטר `t` של f נבנה **ישירות** מהזמני (move constructor, או copy elision), ונמצא במסגרת של f: `{1, →C, →D}`. הוא **לא** עותק עמוק."] },
      { t: "table", head: ["מקום", "מה יש שם"], rows: [["Stack · הבלוק הראשי", "`t: data=1, left=null, right=→A`"], ["Stack · מסגרת f", "כתובת חזרה, `t: data=1, left=→C, right=→D`"], ["Heap A", "`data=2, left=null, right=→B`"], ["Heap B", "`data=3, left=null, right=null`"], ["Heap C", "`data=2, left=null, right=null`"], ["Heap D", "`data=3, left=null, right=null`"]] },
      { t: "note", x: "ממפתח הבדיקה: ציור של השדות של t ב-Heap במקום במחסנית: ‎−2. ציור חלקי, או התעלמות מהמסגרות הקודמות: ‎−5. ציור של ה-r-value במחסנית **ושימוש ב-copy constructor**: ‎−3. התקבלו גם תשובות שבהן הסטודנטים ״מיינו״ את העץ במקום להכניס כפי שהתקבל בבנאי." },
    ],
  },
  {
    id: "23a-1a", lec: 3, official: false, src: "מבחן יולי 2024 (אביב) מועד א · שאלה 1 א", pts: "10 נק׳",
    title: "myString ו-Rule of 5",
    q: [
      { t: "p", x: "הסבירו בקצרה מהו **כלל ה-5**, והרחיבו את המחלקה כך שתקיים אותו." },
      { t: "code", title: "", lang: "cpp", src: String.raw`class myString {
public:
    myString(const char* s) {
        length = strlen(s);
        buf = new char[length + 1];
        strcpy(buf, s);
    }
    const char* str() { return buf; }
    ~myString() { delete buf; }
private:
    char* buf;
    int length;
};` },
    ],
    sol: [
      { t: "p", x: "**כלל ה-5**: מחלקה שמנהלת משאב (כאן `buf` ב-Heap) חייבת להגדיר את חמש המתודות שקובעות מה קורה למשאב: Destructor, Copy Constructor, Copy Assignment, Move Constructor ו-Move Assignment. ברירות המחדל של הקומפיילר מעתיקות את הכתובת, וזה מוביל למחיקה כפולה ולדליפות." },
      { t: "code", title: "suggested solution", lang: "cpp", src: String.raw`class myString {
public:
    myString(const char* s) : buf(nullptr), length(strlen(s)) {
        buf = new char[length + 1];
        strcpy(buf, s);
    }
    ~myString() { delete[] buf; }
    myString(const myString& other) : buf(new char[other.length + 1]), length(other.length) {
        strcpy(buf, other.buf);
    }
    myString& operator=(const myString& other) {
        if (this != &other) {
            delete[] buf;
            length = other.length;
            buf = new char[length + 1];
            strcpy(buf, other.buf);
        }
        return *this;
    }
    myString(myString&& other) : buf(other.buf), length(other.length) {
        other.buf = nullptr;
        other.length = 0;
    }
    myString& operator=(myString&& other) {
        if (this != &other) {
            delete[] buf;
            buf = other.buf;     length = other.length;
            other.buf = nullptr; other.length = 0;
        }
        return *this;
    }
    const char* str() const { return buf; }
private:
    char* buf;
    int length;
};`, notes: { 7: "**באג במקור**: `buf` הוקצה עם `new char[...]`, ולכן משחררים עם `delete[]`. `delete` רגיל על מערך הוא התנהגות לא מוגדרת. כדאי לציין את זה בתשובה.", 8: "עותק עמוק: מקצים מערך חדש ומעתיקים את התווים, לא את הכתובת.", 12: "בדיקת השמה עצמית לפני שמשחררים.", 20: "לוקחים את המערך של האובייקט הזמני ומאפסים אצלו. `delete[] nullptr` הוא חוקי, ולכן הדיסטרקטור שלו לא יזיק." } },
      { t: "note", x: "אין פתרון רשמי לשאלה הזו בקבצים, ולכן זה פתרון מוצע. ה-member initializer list בבנאי הראשון מאתחל לפי סדר ההגדרה (buf ואז length), ולכן את buf מאתחלים בגוף אחרי ש-length מוכן." },
    ],
  },
  {
    id: "24c-1", lec: 3, official: true, pdf: C, src: "מבחן 2024 מועד ג (24-c) · שאלה 1", pts: "35 נק׳",
    title: "copy_on_write: שכפול רק כשבאמת משנים",
    q: [
      { t: "p", x: "האופטימיזציה **copy on write** משהה את השכפול של אובייקט עד שמתבצעת עליו פעולה שמשנה אותו. כל עוד רק קוראים, האובייקט משותף. נתונה מחלקה `A` עם `clone()`, `get()` ו-`set(int)`. מגדירים תבנית `copy_on_write<T>` שעוטפת `T* ptr`, ומי שקורא ל-`on_write()` מודיע שהוא עומד לשנות את האובייקט." },
      { t: "list", items: ["**(א)** השלימו את `on_write()` (5 נק׳).", "**(ב)** עדכנו את הקוד כך שהאופטימיזציה תתרחש, וציירו את הזיכרון לפני ואחרי ההשמה (15 נק׳): `A* a = new A(3); A* b = a->clone(); cout << b->get(); a->set(5);`", "**(ג)** בקטע שבו b מוגדר בבלוק פנימי, נמחק, ורק אחר כך `a->set(5)`: הסבירו למה לא חייבים לשכפל, ותקנו את המחלקה כך שתשכפל רק כשצריך (15 נק׳)."] },
    ],
    sol: [
      { t: "code", title: "א + ב", lang: "cpp", src: String.raw`template <typename T>
class copy_on_write {
public:
    T* ptr;
    copy_on_write(T* p) : ptr(p) {}
    void on_write() { ptr = ptr->clone(); }
};
{
    copy_on_write<A> a(new A(3));
    copy_on_write<A> b(a.ptr);     // shares the same A
    std::cout << b.ptr->get();
    a.on_write();                  // now a gets its own copy
    a.ptr->set(5);
}`, notes: { 6: "מי שעומד לכתוב מקבל עותק משלו, והמקורי נשאר למי שעדיין קורא ממנו.", 10: "במקום `clone()`, b פשוט מקבל את אותה כתובת. לפני ההשמה: שני העוטפים על המחסנית מצביעים לאותו A(3) ב-Heap.", 12: "אחרי: a מצביע ל-A חדש (שהפך ל-5), ו-b ממשיך להצביע ל-A(3) המקורי. (בפתרון הרשמי כתוב `a.on_copy()` ו-`a->ptr`; השמות הנכונים הם `on_write` ו-`a.ptr`.)" } },
      { t: "p", x: "**(ג)** כש-b יוצא מה-scope, יש רק מצביע אחד לאובייקט. אין עם מי לחלוק, ולכן אפשר לשנות במקום בלי לשכפל. הפתרון: **מונה רפרנסים**, בדיוק כמו `smart_ptr` מהרצאה 3, ושכפול רק אם המונה גדול מ-1." },
      { t: "code", title: "ג: reference counting", lang: "cpp", src: String.raw`template <typename T>
class copy_on_write {
public:
    T* ptr;
    int* rc;
    copy_on_write(T* p) : ptr(p), rc(new int(1)) {}
    copy_on_write(const copy_on_write& other) : ptr(other.ptr), rc(other.rc) { (*rc)++; }
    copy_on_write& operator=(const copy_on_write& other) {
        if (this != &other) { clean(); ptr = other.ptr; rc = other.rc; (*rc)++; }
        return *this;
    }
    ~copy_on_write() { clean(); }
    void on_write() {
        if ((*rc) > 1) {
            (*rc)--;              // we leave the shared object
            ptr = ptr->clone();
            rc = new int(1);      // and start our own count
        }
    }
private:
    void clean() {
        (*rc)--;
        if ((*rc) == 0) { delete ptr; delete rc; }
    }
};`, notes: { 7: "העתקה של העוטף = עוד מישהו חולק את האובייקט.", 13: "רק אם מישהו אחר עדיין מחזיק את האובייקט, צריך לשכפל.", 14: "**תוספת שחסרה בפתרון הרשמי**: שם רק `ptr = ptr->clone()`, בלי לעדכן את המונה. כך המונה הישן נשאר גבוה מדי (האובייקט המקורי לא יימחק לעולם), והעותק החדש חולק מונה עם המקורי. כאן מורידים את הישן ופותחים מונה חדש." } },
    ],
  },

  // ===================== Lecture 4 =====================
  {
    id: "23a-1b", lec: 4, official: false, src: "מבחן יולי 2024 (אביב) מועד א · שאלה 1 ב–ו", pts: "33 נק׳",
    title: "Shape, Rectangle ו-myString: יחסים, v-table וזיכרון",
    q: [
      { t: "code", title: "", lang: "cpp", src: String.raw`class Shape {
public:
    virtual int GetArea() const = 0;
    virtual const char* GetName() = 0;
};
class Rectangle : public Shape {
public:
    Rectangle(int length, int width)
        : width_(width), length_(length), shapeName(myString("Rectangle")) {}
    virtual int GetArea() const { return length_ * width_; }
    virtual const char* GetName() { return shapeName.str(); }
private:
    int length_;
    int width_;
    myString shapeName;
};
int main() {
    Rectangle rect(5, 4);
    Shape* shp = &rect;
    // Print the area of the rectangle
    std::cout << "The area of the " << shp->GetName() << " is " << shp->GetArea() << std::endl;
    return 0;
}` },
      { t: "list", items: ["מה היחס בין Shape ל-Rectangle? (2)", "מה היחס בין Rectangle ל-myString? (2)", "מה תדפיס התוכנית? (2)", "הסבירו כיצד התוכנית יודעת להריץ את הקוד של Rectangle ב-`shp->GetName()`. פרטו את כל שלבי החישוב. (6)", "ציירו את הזיכרון בהערה. data segment מכתובת 1000, code segment מ-100, Heap מ-10,000. (21)"] },
    ],
    sol: [
      { t: "list", items: ["**Shape ← Rectangle**: `is-a` (ירושה). Shape היא מחלקה אבסטרקטית (ממשק), ו-Rectangle מממשת אותה.", "**Rectangle ← myString**: `has-a` (composition): שדה `shapeName`.", "**פלט**: `The area of the Rectangle is 20`."] },
      { t: "h", x: "איך מגיעים ל-Rectangle::GetName" },
      { t: "steps", items: ["לכל מחלקה עם מתודות וירטואליות יש v-table. ל-Rectangle: `[GetArea → כתובת הקוד של Rectangle::GetArea, GetName → כתובת Rectangle::GetName]`. (ל-Shape אין מימושים, כי הן `= 0`.)", "כש-`rect` נבנה, התא הראשון שלו, ה-vptr, מאותחל לכתובת ה-v-table של **Rectangle**.", "`shp` מחזיק את הכתובת של rect. הקומפיילר מתרגם את `shp->GetName()` לנוסחה: קרא את ה-vptr מ-`*shp`, גש לתא 1 בטבלה (GetName היא השנייה), ו-`pc =` הכתובת שבתא.", "בנוסף מועבר `this = shp` כפרמטר נסתר, כדי ש-GetName תיגש ל-`shapeName` של rect."] },
      { t: "h", x: "תמונת הזיכרון בנקודה המסומנת" },
      { t: "table", head: ["אזור", "תוכן"], rows: [["**Code (מ-100)**", "הקוד של `main`, `Rectangle::Rectangle`, `Rectangle::GetArea`, `Rectangle::GetName`, `myString::myString`, `myString::str`, `~myString` (כתובות לדוגמה: GetArea=200, GetName=300)"], ["**Data (מ-1000)**", "v-table של Rectangle @1000: `[200, 300]`. וגם המחרוזות הקבועות `\"Rectangle\"`, `\"The area of the \"`, `\" is \"`"], ["**Stack · main**", "`rect`: vptr=1000, length_=5, width_=4, shapeName{buf=→10000, length=9}. ואחריו `shp` = הכתובת של rect"], ["**Heap (מ-10,000)**", "מערך 10 תווים: `Rectangle\\0`, שהוקצה בבנאי של myString"]] },
      { t: "note", x: ["**מלכודת שכדאי לציין**: `shapeName(myString(\"Rectangle\"))` יוצר myString זמני ואז מעתיק ממנו. ל-myString המקורי אין Copy Constructor, ולכן נוצרת העתקה רדודה: לזמני ולשדה יש אותו buf. כשהזמני נהרס, הוא מוחק את buf, והשדה מצביע לזיכרון משוחרר. (קומפיילר מודרני ככל הנראה יבטל את הזמני, אבל לפי המודל של הקורס, וללא Rule of 5 מסעיף א, זה באג.) עם Rule of 5 מסעיף א, ה-move constructor פותר את זה.", "עוד הערה: סדר האתחול נקבע לפי סדר ההגדרה (length_, width_, shapeName), לא לפי הסדר ברשימת האתחול. `-Weffc++` יזהיר על זה."] },
      { t: "note", title: "פתרון מוצע", x: "אין פתרון רשמי לשאלה הזו בקבצים. הכתובות בטבלה הן דוגמה; בציור במבחן מספיק לשמור על החלוקה לאזורים ועל המצביעים ביניהם." },
    ],
  },
  {
    id: "24b-1", lec: 4, official: true, pdf: B, src: "מבחן 2024 מועד ב (24-b) · שאלה 1 א–ג", pts: "25 נק׳",
    title: "InorderBinaryTree: ירושה, ממשקים ו-const",
    q: [
      { t: "p", x: "נתונה `BinaryTree<T>` עם Rule of 5 מלא (ה-`clean` וה-`copy` הן `virtual protected`, והשדות `left`, `right` הם `protected`). ונתונים ה״ממשקים״:" },
      { t: "code", title: "", lang: "cpp", src: String.raw`template <typename T> class Func {
public: virtual void apply(T& item) const = 0;
};
template <typename T> class Traversable {
public: virtual void traverse(const Func<T>& f) = 0;
};` },
      { t: "list", items: ["**(א)** כתבו `InorderBinaryTree` שמרחיבה את BinaryTree ומממשת Traversable (Inorder: שמאל, שורש, ימין). מספיק Rule of 3, בלי לשנות את BinaryTree ובלי לכתוב מחדש פונקציות שלא צריך. (15)", "**(ב)** סטודנטית הציעה: `apply(const T& item) const` ו-`traverse(...) const`. מה ההשלכה? (5)", "**(ג)** סטודנט הציע: `apply(T& item) const` (בלי const על item) ו-`traverse(...) const`. יתקמפל? הייתם מקבלים? (5)"] },
    ],
    sol: [
      { t: "code", title: "א: official solution", lang: "cpp", src: String.raw`template <typename T>
class InorderBinaryTree : public BinaryTree<T>, public Traversable<T> {
protected:
    virtual void copy(const BinaryTree<T>& other) {
        left  = (other.left  == nullptr) ? nullptr : new InorderBinaryTree<T>(*(other.left));
        right = (other.right == nullptr) ? nullptr : new InorderBinaryTree<T>(*(other.right));
    }
public:
    InorderBinaryTree(T d) : BinaryTree<T>(d) {}
    InorderBinaryTree(T d, InorderBinaryTree<T>* l, InorderBinaryTree<T>* r) : BinaryTree<T>(d, l, r) {}
    virtual void traverse(const Func<T>& f) {
        if (getLeft() != nullptr)  ((InorderBinaryTree<T>*)getLeft())->traverse(f);
        f.apply(getData());
        if (getRight() != nullptr) ((InorderBinaryTree<T>*)getRight())->traverse(f);
    }
};`, notes: { 2: "is-a BinaryTree (האב הראשון) ומממשת את Traversable (ממשק). בדיוק המוסכמה של הרצאה 4.", 4: "**הנקודה החשובה**: copy המקורית יוצרת `new BinaryTree`, כלומר תתי־עצים בלי traverse. דורסים אותה כדי שהעותקים יהיו InorderBinaryTree. בגלל ש-copy וירטואלית, הבנאי המעתיק והשמה של האב יקראו לגרסה שלנו. (במפתח הבדיקה: ‎−3 על מי שלא טיפל בזה.)", 9: "קוראים לבנאי של האב ברשימת האתחול.", 12: "Inorder: קודם תת־העץ השמאלי, אחר כך השורש, אחר כך הימני. ה-casting נדרש כי getLeft מחזיר `BinaryTree<T>*`." } },
      { t: "note", x: "דקויות: בתוך מחלקה שיורשת מ-template, צריך `this->left` (או `BinaryTree<T>::left`) כדי לגשת לשדות של האב, ו-`getData()` מחזירה עותק (r-value) שלא נקשר ל-`T&`. במבחן לא הורידו על זה נקודות, אבל זה מה שקומפיילר אמיתי היה אומר." },
      { t: "p", x: "**(ב)** המשמעות: המעבר על העץ **לא משנה אותו כלל**: לא נוספים קודקודים (`traverse` היא const) ולא משתנים הערכים בקודקודים (`apply` מקבלת `const T&`). במפתח: תשובה כללית כמו ״האובייקט אינו משתנה״ בלי לפרט את שני הדברים, עד 3 נק׳." },
      { t: "p", x: "**(ג)** התוכנית **תתקמפל**: `traverse const` רק מבטיחה לא לשנות את שדות העץ ולא לקרוא למתודות לא-const. אבל **לא מומלץ**: `item` אינו const, כך ש-Func יכולה לשנות את הערכים בקודקודים (ה-const של `apply` מגן רק על אובייקט ה-Func עצמו). מי שרואה `traverse(...) const` מצפה ששום דבר בעץ לא ישתנה. כדי לקבל ניקוד היה צריך לציין שזה מתקמפל, ולנמק למה לא מומלץ." },
    ],
  },

  // ===================== Lecture 5 =====================
  {
    id: "24a-2a", lec: 5, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 2 א", pts: "10 נק׳",
    title: "אינווריאנטה ותנאים לממשק Set",
    q: [
      { t: "code", title: "", lang: "java", src: String.raw`public interface Set<T> {
    boolean contains(T obj);
    void add(T obj);
}` },
      { t: "p", x: "הגדירו תכונה נשמרת לממשק, ותנאי התחלה וסיום ל-`add`. אם צריך, הרחיבו את הממשק." },
    ],
    sol: [
      { t: "p", x: "התכונה המרכזית של קבוצה היא **שאין כפילויות**. עם `contains` לבד אי אפשר לבטא את זה (צריך לעבור על כל האיברים ולספור). מוסיפים שאילתות:" },
      { t: "code", title: "official solution", lang: "java", src: String.raw`int size();
T itemAt(int i);
int occurs(T item);     // returns the number of occurrences of a given item

// @INV:  for 0 <= i < size(): occurs(itemAt(i)) == 1
// add:
// @PRE:  occurs(@param obj) == 0
// @POST: occurs(@param obj) == 1`, notes: { 5: "כל איבר שמופיע בקבוצה מופיע בה בדיוק פעם אחת.", 7: "לפי הפתרון הרשמי, אפשר להוסיף רק איבר שעוד לא קיים. (אפשרות אחרת, שמתאימה למימוש שמתעלם מכפילויות: בלי תנאי התחלה, ובסיום `occurs(obj) == 1`, ו-`size()` גדל ב-1 רק אם obj לא היה קודם.)" } },
      { t: "note", x: "ממפתח הבדיקה: הטעות הנפוצה הייתה אינווריאנטה שלא מבטאת את התכונה המרכזית של סט, מבנה עם איברים ייחודיים (עד ‎−4)." },
    ],
  },

  // ===================== Lecture 6 =====================
  {
    id: "24a-2bc", lec: 6, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 2 ב–ג", pts: "10 נק׳",
    title: "SetImpl: בטוחה? נכונה?",
    q: [
      { t: "code", title: "", lang: "java", src: String.raw`class SetImpl<T> implements Set<T> {
    private volatile Link<T> head;
    public void add(T obj) {
        if (head == null) head = new Link<T>(obj, null);
        else add(head, obj);
    }
    private void add(Link<T> curr, T obj) {
        if (curr.data.equals(obj)) return;
        if (curr.next == null) curr.next = new Link(obj, null);
        else add(curr.next, obj);
    }
    private static final class Link<T> {
        private T data;
        private volatile Link<T> next;
        ...
    }
}` },
      { t: "list", items: ["**(ב)** האם SetImpl בטוחה בחישוב מקבילי? אם כן נמקו, אם לא הראו תרחיש. (5)", "**(ג)** האם היא נכונה? (5)"] },
    ],
    sol: [
      { t: "p", x: "**(ב) בטוחה.** האינווריאנטה נשברת רק אם אותו איבר נכנס פעמיים. נניח ששני ת׳רדים מוסיפים את אותו x. או שהראשון מספיק לבצע את ההשמה (`curr.next = ...`) לפני שהשני בודק את התנאי, ואז השני יראה את x ויחזור. או שהראשון מבצע את ההשמה **אחרי** שהשני בדק, ואז השני **ידרוס** את ההשמה של הראשון: x עדיין יופיע פעם אחת. אין בעיות visibility כי החוליות volatile." },
      { t: "code", title: "", lang: "java", src: String.raw`if (curr.next == null)
    curr.next = new Link(obj, null);` },
      { t: "p", x: "**(ג) לא נכונה.** תרחיש: קבוצה ריקה. T1 מוסיף 1 ו-T2 מוסיף 2. בכל הרצה סדרתית בסוף יש גם 1 וגם 2. אבל ייתכן ששניהם בודקים `head == null` ורואים true, ואז שניהם מציבים ל-head בזה אחר זה. אחד הערכים נדרס, והקבוצה מכילה איבר אחד." },
      { t: "note", x: "ממפתח הבדיקה: ״המחלקה בטוחה כי היא שומרת על האינווריאנטה״ הוא לא נימוק, אלא חזרה על ההגדרה (בד״כ 1 נק׳). צריך להתייחס לגישה מקבילית של כמה ת׳רדים, ובפרט לדריסה של חוליות." },
    ],
  },
  {
    id: "24c-2", lec: 6, official: true, pdf: C, src: "מבחן 2024 מועד ג (24-c) · שאלה 2", pts: "30 נק׳",
    title: "SetImpl: סנכרון, Immutable ו-printAll",
    q: [
      { t: "p", x: "נתונה `SetImpl` עם `contains`, `add`, `iterator()` ו-`clone()` (שכפול של כל החוליות)." },
      { t: "list", items: ["**(א)** סנכרנו כך שתהיה בטוחה ונכונה. ציינו רק מה נדרש. (5)", "**(ב)** ממשו בתבנית Immutable Objects. (10)", "**(ג)** הייתם ממליצים על א או על ב לתוכנית מקבילית? נמקו. (5)", "**(ד)** נוספה `printAll`. מימוש 1: `iterator()` ישירות. מימוש 2: `clone().iterator()`. יש תרחיש בעייתי? ההדפסה זהה? במה הייתם בוחרים? (10)"] },
    ],
    sol: [
      { t: "p", x: "**(א)** מוסיפים `synchronized` (על this) לכל המתודות ה-public." },
      { t: "p", x: "**(ב)** מוסיפים `clone(T item)` שמשכפל את הרשימה ומוסיף את item בסוף אם הוא לא קיים, ו-`add` מחזירה את העותק:" },
      { t: "code", title: "official solution (core)", lang: "java", src: String.raw`public Set<T> clone(T item) {
    if (head == null) return new SetImpl(item);
    boolean bFound = false;
    Link<T> thisCurr = head;
    Link<T> copyCurr = new Link<T>(thisCurr.data, null);
    Set<T> ret = new SetImpl(copyCurr);
    if (item.equals(thisCurr.data)) bFound = true;
    while (thisCurr.next != null) {
        if (item.equals(thisCurr.next.data)) bFound = true;
        copyCurr.next = new Link<T>(thisCurr.next.data, null);
        thisCurr = thisCurr.next;
        copyCurr = copyCurr.next;
    }
    if (!bFound) copyCurr.next = new Link<T>(item, null);
    return ret;
}
public Set<T> add(T obj) { return clone(obj); }`, notes: { 7: "**תיקון לפתרון הרשמי**: שם הבדיקה נעשית רק על `thisCurr.data` בתוך הלולאה, ולכן האיבר **האחרון** אף פעם לא נבדק. אם item שווה לאחרון, הוא יתווסף שוב. כאן בודקים כל איבר, כולל הראשון.", 17: "add לא משנה את הקבוצה, אלא מחזירה קבוצה חדשה. (הממשק צריך להתעדכן: `Set<T> add(T)`. ״המהדרין״ מגדירים גם את המחלקה final.)" } },
      { t: "p", x: "**(ג)** לא הייתי ממליץ על ב: השכפול כבד (O(n) לכל הוספה), וקשה למזג עותקים של קבוצה בסוף." },
      { t: "p", x: "**(ד)** במימוש 2 (Snapshot) נדפיס את המבנה כפי שהיה בתחילת המתודה. במימוש 1 ייתכן שבזמן ההדפסה יתווספו איברים, וגם הם יודפסו. אין `remove`, ולכן לא ייתכן שנחשוב שיש איבר והוא יימחק לפני שנדפיס. אין בעיה מהותית באף אחד, ולכן **הראשון**, כי הוא יעיל יותר." },
    ],
  },

  // ===================== Lecture 7 =====================
  {
    id: "24a-2d", lec: 7, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 2 ד", pts: "10 נק׳",
    title: "add בגישת lock-free",
    q: [
      { t: "p", x: "סנכרנו את `add` של SetImpl (מהשאלה הקודמת) בגישת **lock-free**, כך שתהיה בטוחה ונכונה." },
    ],
    sol: [
      { t: "code", title: "official solution", lang: "java", src: String.raw`class SetImpl<T> implements Set<T> {
    private AtomicReference<Link<T>> head = new AtomicReference<>(null);
    public void add(T obj) {
        if (!head.compareAndSet(null, new Link<T>(obj, null)))
            add(head.get(), obj);
    }
    private void add(Link<T> curr, T obj) {
        if (curr.data.equals(obj)) return;
        if (!(new AtomicReference<Link<T>>(curr.next)).compareAndSet(null, new Link<T>(obj, null)))
            add(curr.next, obj);
    }
}`, notes: { 4: "CAS על head: אם הקבוצה ריקה, ננסה להיות הראשונים. אם נכשלנו (מישהו אחר הקדים), ממשיכים לרשימה.", 9: "**שימו לב**: `new AtomicReference<>(curr.next)` יוצר אטומי **חדש** עם **עותק** של הערך. ה-CAS שלו לא משנה את `curr.next` בפועל. המימוש הנכון: לשמור את `next` בכל חוליה כ-`AtomicReference<Link<T>>` (או `AtomicReferenceFieldUpdater`), ולעשות `curr.next.compareAndSet(null, newLink)`. הרעיון של הפתרון הרשמי נכון, הקוד לא." } },
      { t: "code", title: "the same idea, with an atomic next in each link", lang: "java", src: String.raw`private static final class Link<T> {
    final T data;
    final AtomicReference<Link<T>> next = new AtomicReference<>(null);
}
private void add(Link<T> curr, T obj) {
    while (true) {
        if (curr.data.equals(obj)) return;
        Link<T> nxt = curr.next.get();
        if (nxt == null) {
            if (curr.next.compareAndSet(null, new Link<>(obj))) return;
        } else curr = nxt;
    }
}`, notes: { 10: "אם הצלחנו, סיימנו. אם נכשלנו, מישהו אחר הוסיף חוליה, ובסיבוב הבא נתקדם אליה (ונבדוק שהיא לא obj)." } },
      { t: "note", x: "מהפתרון הרשמי: ״פתרון המבוסס על busy-wait עם CAS על משתנה בוליאני אינו lock-free, כפי שנלמד במפורש בהרצאה״." },
    ],
  },
  {
    id: "24b-2", lec: 7, official: true, pdf: B, src: "מבחן 2024 מועד ב (24-b) · שאלה 2", pts: "30 נק׳",
    title: "Barrier ופילוסופים מנומסים",
    q: [
      { t: "p", x: "המחלקה **Barrier** מתאמת בין ת׳רדים כך שהמשימות מחולקות לשלבים משותפים: ת׳רד שסיים שלב קורא ל-`await()` וממתין לשאר. כשכולם סיימו, כולם ממשיכים. `await` מחזירה את המיקום של הת׳רד (1 לראשון, N לאחרון). בנוסף: `getNumberWaiting()`, `getParties()` (כמה עוד לא סיימו), ו-`reset()`." },
      { t: "list", items: ["**(א)** ממשו את Barrier. (15)", "**(ב)** נתון קוד הפילוסופים עם resource ordering (synchronized לפי identityHashCode). השתמשו ב-Barrier כך שאף פילוסוף לא יאכל בזמן שאחר חושב. (5)", "**(ג)** לכל אחד מ-deadlock, livelock, starvation: האם ייתכן בקוד המקורי, והאם אחרי העדכון? (10)"] },
    ],
    sol: [
      { t: "code", title: "official solution", lang: "java", src: String.raw`public class Barrier {
    private final int threadsNum;
    private int iDone;
    Barrier(int threadsNum) { this.threadsNum = threadsNum; this.iDone = 0; }
    public synchronized int await() throws InterruptedException {
        iDone++;
        int ret = iDone;
        if (iDone < threadsNum) this.wait();
        else { iDone = 0; this.notifyAll(); }
        return ret;
    }
    public synchronized void reset() { iDone = 0; this.notifyAll(); }
    public synchronized int getParties() { return threadsNum - iDone; }
    public synchronized int getNumberWaiting() { return iDone; }
}`, notes: { 7: "שומרים את המיקום לפני שממתינים, כי האחרון יאפס את iDone.", 8: "בהרצאה למדנו `while`, לא `if`. כאן `if` עובד כי רק האחרון מעיר, ואז כולם באמת צריכים להמשיך. אבל wait יכול להתעורר ״סתם״ (spurious wakeup), ו-while עם מונה דורות הוא הפתרון החסין.", 9: "האחרון מאפס לשלב הבא ומעיר את כולם." } },
      { t: "p", x: "**(ב)** מוסיפים שדה `Barrier barrier` לכל פילוסוף (אותו מופע, `new Barrier(5)` ב-main), ו-`barrier.await()` **אחרי** `think()` ו**אחרי** האכילה. כך כולם חושבים, מחכים, כולם אוכלים, מחכים." },
      { t: "table", head: ["", "לפני", "אחרי"], rows: [["Deadlock", "לא: resource ordering", "לא: resource ordering"], ["Livelock", "לא: אין חסימה הדדית עם תנאי התחלה", "לא"], ["Starvation", "**אפשרי** תיאורטית: synchronized לא הוגן", "**לא**: אחרי כל שלב כולם ממתינים, כך שהחסום בהכרח יתפוס את המנעול"]] },
    ],
  },

  // ===================== Lecture 8 =====================
  {
    id: "23a-2", lec: 8, official: false, src: "מבחן יולי 2024 (אביב) מועד א · שאלה 2", pts: "33 נק׳",
    title: "שרת HTTP: מלקוח בודד ל-Thread Pool",
    q: [
      { t: "p", x: "נתון שרת HTTP פשוט (נוצר ע״י ChatGPT) שמשרת לקוח אחד ונסגר: `ServerSocket(8080)`, `accept`, קריאת שורה עם `BufferedReader`, כתיבה של `HTTP/1.1 200 OK...Hello World!` + הבקשה, וסגירה." },
      { t: "list", items: ["**(א)** הרחיבו לשרת שמשרת לקוחות כל הזמן עד שמבקשים להפסיק, במודל Thread Pool או Thread per Client. שחררו משאבים, טפלו ב-Exception, ודאו שכל ה-sockets נסגרים בכל תרחיש, ושהמימוש גנרי מבחינת קידוד ופרוטוקול. (21)", "**(ב)** חולשה אחת של Thread Pool שאין ב-Thread per Client, ולהפך. (6)", "**(ג)** איך ה-Reactor מתמודד עם החולשות מ-ב? (6)"] },
    ],
    sol: [
      { t: "p", x: "**(א)** הדרך הטבעית: התבנית של ההרצאה. הקידוד והפרוטוקול מוזרקים כ-Supplier, מודל המקביליות ב-`execute`, ו-try-with-resources דואג לסגירה." },
      { t: "code", title: "suggested solution", lang: "java", src: String.raw`public class ThreadPoolServer<T> {
    private final int port;
    private final Supplier<MessagingProtocol<T>> protocolFactory;
    private final Supplier<MessageEncoderDecoder<T>> encdecFactory;
    private final ExecutorService pool;
    private ServerSocket sock;

    public ThreadPoolServer(int port, int nThreads,
                            Supplier<MessagingProtocol<T>> p, Supplier<MessageEncoderDecoder<T>> e) {
        this.port = port; this.protocolFactory = p; this.encdecFactory = e;
        this.pool = Executors.newFixedThreadPool(nThreads);
    }
    public void serve() {
        try (ServerSocket serverSock = new ServerSocket(port)) {
            this.sock = serverSock;
            while (!Thread.currentThread().isInterrupted()) {
                Socket clientSock = serverSock.accept();
                pool.execute(new ConnectionHandler<>(clientSock, encdecFactory.get(), protocolFactory.get()));
            }
        } catch (IOException ex) {
            // closed by close(), or a real error
        } finally {
            pool.shutdownNow();
        }
    }
    public void close() throws IOException { if (sock != null) sock.close(); }
}

class ConnectionHandler<T> implements Runnable {
    ...
    public void run() {
        try (Socket s = this.sock;
             BufferedInputStream in = new BufferedInputStream(s.getInputStream());
             BufferedOutputStream out = new BufferedOutputStream(s.getOutputStream())) {
            int read;
            while (!protocol.shouldTerminate() && (read = in.read()) >= 0) {
                T msg = encdec.decodeNextByte((byte) read);
                if (msg != null) {
                    T response = protocol.process(msg);
                    if (response != null) { out.write(encdec.encode(response)); out.flush(); }
                }
            }
        } catch (IOException ex) { ex.printStackTrace(); }
    }
}
// usage: new ThreadPoolServer<>(8080, 10, HttpProtocol::new, LineMessageEncoderDecoder::new).serve();`, notes: { 14: "try-with-resources סוגר את ה-ServerSocket בכל מסלול יציאה, גם בחריגה.", 18: "לכל לקוח מופעים חדשים של קידוד ופרוטוקול. הכול גנרי.", 23: "`shutdownNow` שולח interrupt לכל ת׳רדי המאגר.", 26: "`close()` מת׳רד אחר: סגירת ה-ServerSocket משחררת את `accept` עם חריגה, והלולאה נגמרת.", 32: "גם ה-socket של הלקוח וגם הזרמים נסגרים אוטומטית, בכל תרחיש." } },
      { t: "p", x: "**(ב)** Thread Pool: **הוגנות וניצולת**: ת׳רד ״תקוע״ עם לקוח עד סוף השיחה, גם כשהלקוח לא שולח כלום, ולקוחות אחרים לא מקבלים שירות כלל. Thread per Client: **סקלביליות**: ת׳רד לכל לקוח, ועם הרבה לקוחות נגמרים המשאבים, ואין שימוש חוזר בת׳רדים." },
      { t: "p", x: "**(ג)** ב-Reactor ת׳רד הסלקטור מטפל בכל ה-I/O ב-non-blocking, כך שאין ת׳רד שמחכה ללקוח. ת׳רדי העבודה (מספר קבוע) מקבלים **הודעה** ולא שיחה, ולכן כל הלקוחות מתקדמים בתורם (הוגנות), אף ת׳רד לא נחסם על I/O (ניצולת), ומספר הת׳רדים לא תלוי במספר הלקוחות (סקלביליות)." },
    ],
  },
  {
    id: "24a-3", lec: 8, official: true, pdf: A, src: "מבחן 2024 מועד א (24-a) · שאלה 3", pts: "35 נק׳",
    title: "ריאקטור עם שני ת׳רדי תקשורת",
    q: [
      { t: "p", x: "סטודנט החליט לייעל את הריאקטור: ב-`handleReadWrite` הקריאה והכתיבה נשלחות ל-`ExecutorService communicationThreads = Executors.newFixedThreadPool(2)`. (שאר קוד הריאקטור, ה-NonBlockingConnectionHandler וה-ActorThreadPool כמו בכיתה; בנספח של המבחן המקורי.)" },
      { t: "code", title: "", lang: "java", src: String.raw`private void handleReadWrite(SelectionKey key) {
    NonBlockingConnectionHandler<T> handler = (NonBlockingConnectionHandler<T>) key.attachment();
    if (key.isReadable()) {
        communicationThreads.submit(() -> {
            Runnable task = handler.continueRead();
            if (task != null) pool.submit(handler, task);
            else if (!key.isValid()) return;
        });
    }
    if (key.isWritable()) {
        communicationThreads.submit(() -> { handler.continueWrite(); });
    }
}` },
      { t: "p", x: "נתון: SocketChannel בטוחה (שני read לא יקראו בו־זמנית, שני write לא יכתבו בו־זמנית, read ו-write במקביל זה בסדר). ByteBuffer אינה Thread-Safe." },
      { t: "list", items: ["**(א)** ציינו 4 תרחישים בעייתיים שונים. (20)", "**(ב)** תקנו, בפתרון היעיל ביותר מבחינת מקבול, בלי להוריד את 2 ת׳רדי התקשורת. (10)", "**(ג)** סטודנטית הציעה במקום זה להקטין ל-ת׳רד תקשורת אחד. זה פותר? (5)"] },
    ],
    sol: [
      { t: "p", x: "**(א)** ההצעה פותחת מקביליות חדשה: שני ת׳רדים ב-continueRead על אותו לקוח, שניים ב-continueWrite, read מול write על אותו לקוח, ות׳רד עבודה מול ת׳רד תקשורת **שאינו ת׳רד הסלקטור**. הבעיות:" },
      { t: "list", ol: true, items: ["**שני continueRead על אותו לקוח**: הקריאה מהערוץ תקינה, אבל המשימות נכנסות ל-ActorThreadPool **בסדר הפוך**. (i) חלקי הודעות מגיעים למקודד בסדר שגוי, ומתבצעות הודעות שלא נשלחו. (ii) הודעות שלמות מתבצעות בסדר הפוך.", "**שני continueWrite**: שניהם עושים `peek` לאותו ByteBuffer. הראשון כותב, השני כותב כלום (הבתים כבר נכתבו), ושניהם `remove`. **התשובה הבאה נמחקת לפני שנשלחה.**", "**`chan.write(top)` במקביל ל-`top.hasRemaining()`** על אותו ByteBuffer, שאינו Thread-Safe: תוצאה שגויה.", "**ת׳רד עבודה מול ת׳רד תקשורת ב-continueWrite**: ת׳רד התקשורת רואה תור ריק ומוסיף ל-selectorTasks בקשה ל-OP_READ. ביני לבין זה ת׳רד עבודה הוסיף תשובה וביקש READ|WRITE. אם הבקשות נכנסות בסדר: READ|WRITE ואז READ, הסלקטור יישן על READ בלבד, והתשובה לא תישלח."] },
      { t: "note", x: "מההערות של הבודק: בעיות ״הוגנות״ אינן רלוונטיות (קיימות גם בריאקטור המקורי), וגם לא ״ביצוע משימה ריקה״ וכדומה." },
      { t: "p", x: "**(ב)** בעיות 1–3 נפתרות ע״י הפיכת `communicationThreads` ל-**ActorThreadPool**: אין שתי משימות תקשורת של אותו לקוח במקביל, והן רצות בסדר. בעיה 4 עדיין קיימת (ת׳רד עבודה ות׳רד תקשורת ב-pools שונים), ולכן מסנכרנים על `writeQueue` את ההוספה+עדכון הרישום ואת הבדיקה+עדכון:" },
      { t: "code", title: "official fix", lang: "java", src: String.raw`ActorThreadPool<NonBlockingConnectionHandler> communicationThreads = new ActorThreadPool<>(2);
...
communicationThreads.submit(handler, () -> { ...continueRead...  });
communicationThreads.submit(handler, () -> { handler.continueWrite(); });

// in the worker task (continueRead's lambda):
synchronized (writeQueue) {
    writeQueue.add(ByteBuffer.wrap(encdec.encode(response)));
    reactor.updateInterestedOps(chan, SelectionKey.OP_READ | SelectionKey.OP_WRITE);
}
// in continueWrite:
synchronized (writeQueue) {
    if (writeQueue.isEmpty()) {
        if (protocol.shouldTerminate()) close();
        else reactor.updateInterestedOps(chan, SelectionKey.OP_READ);
    }
}`, notes: { 3: "ה-handler משמש כ-actor: כל המשימות של אותו לקוח מסודרות.", 7: "הוספה ובקשה לעדכון כפעולה אחת.", 13: "בדיקה ובקשה לעדכון כפעולה אחת. כך שתי הבקשות נכנסות ל-selectorTasks בסדר שתואם את מצב התור." } },
      { t: "p", x: "(במפתח: בלי סנכרון writeQueue ‎−2. שימוש ב-ActorThreadPool **יחיד** לעבודה ולתקשורת ‎−2, כי אז אין הבחנה בין כמות הת׳רדים לכל תפקיד.)" },
      { t: "p", x: "**(ג)** לא. בעיה 4 נובעת ממקביליות של ת׳רד עבודה עם ת׳רד תקשורת **שאינו ת׳רד הסלקטור**, וזה עדיין קיים עם ת׳רד אחד. (הבודק: ״לא התייחסתי לזה כטעות נגררת, מדובר בבעיה בסיסית בהבנת הריאקטור״.)" },
    ],
  },
  {
    id: "24b-3bc", lec: 8, official: true, pdf: B, src: "מבחן 2024 מועד ב (24-b) · שאלה 3 ב–ג", pts: "25 נק׳",
    title: "DBServer על Reactor, ו-handleAccept מת׳רד אחר",
    q: [
      { t: "p", x: "נתונה מחלקה `DB` (Thread-Safe, בנאי ריק, אתחול **כבד**) עם `List<String> executeQuery(String query) throws SQLException`." },
      { t: "list", items: ["**(ב)** השלימו `DBServer` שמריץ Reactor עם 10 ת׳רדי עבודה. מקבל שאילתה כמחרוזת ומחזיר: את הרשומה הראשונה, או `\"No Result\"`, או את הודעת השגיאה. (10)", "**(ג)** סטודנט הוסיף `ActorThreadPool<Object> communicationThreads(3)` והעביר אליו גם את `handleAccept` (עם `this` כ-actor), וגם קריאה וכתיבה (עם ה-handler כ-actor), כולל הסנכרון על writeQueue מהמועד הקודם. נתון: ServerSocketChannel **לא** Thread-Safe; Selector ו-SelectionKey כן. מה הבעיה? תקנו. (15)"] },
    ],
    sol: [
      { t: "code", title: "ב: official solution", lang: "java", src: String.raw`class DBProtocol implements MessagingProtocol<String> {
    private boolean shouldTerminate = false;
    private final DB db;
    public DBProtocol(DB db) { this.db = db; }
    public String process(String msg) {
        if (msg.equals("bye")) { shouldTerminate = true; return null; }
        try {
            List<String> records = db.executeQuery(msg);
            return records.isEmpty() ? "No Result" : records.get(0);
        } catch (SQLException e) {
            return e.getMessage();
        }
    }
    public boolean shouldTerminate() { return shouldTerminate; }
}
class DBServer {
    public static void main(String[] args) {
        int port = Integer.parseInt(args[0]);
        DB db = new DB();
        new Reactor<>(10, port, () -> new DBProtocol(db), () -> new LineMessageEncoderDecoder()).serve();
    }
}`, notes: { 19: "**אובייקט DB אחד**, מחוץ ללמבדה. אם היינו כותבים `new DB()` בתוך ה-Supplier, כל לקוח היה יוצר אחד חדש, והאתחול כבד. מותר לשתף כי DB היא Thread-Safe.", 20: "הפרוטוקול כן נוצר לכל לקוח, כי יש לו מצב (shouldTerminate)." } },
      { t: "p", x: "**(ג)** שני ת׳רדי תקשורת לא יכולים לבצע accept במקביל (כולם עם actor אחד, הריאקטור). קריאה וכתיבה מסודרות ב-ActorThreadPool. **הבעיה: מקביליות בין ת׳רד תקשורת שמחבר לקוח, לבין ת׳רד הסלקטור:**" },
      { t: "list", items: ["`clientChan.register(selector, ...)` כשת׳רד הסלקטור ישן ב-`select`: הוא הלך לישון על קבוצת ערוצים אחרת, ולא יתעורר כשהלקוח החדש ישלח הודעות.", "ייתכן שת׳רד התקשורת עצמו **ייתקע** בניסיון לשנות את מבני הנתונים של הסלקטור בזמן ש-select פעיל."] },
      { t: "p", x: "זו בדיוק ״סוגיית שינוי הרישום בסלקטור״ מההרצאה. הפתרון זהה: רק ת׳רד הסלקטור משנה את הסלקטור. ת׳רד אחר מוסיף משימה ל-selectorTasks ועושה wakeup:" },
      { t: "code", title: "official fix", lang: "java", src: String.raw`private void handleAccept(ServerSocketChannel serverChan, Selector selector) {
    communicationThreads.submit(this, () -> {
        SocketChannel clientChan = serverChan.accept();
        clientChan.configureBlocking(false);
        final NonBlockingConnectionHandler<T> handler = new NonBlockingConnectionHandler<>(
                readerFactory.get(), protocolFactory.get(), clientChan, this);
        selectorTasks.add(() -> clientChan.register(selector, SelectionKey.OP_READ, handler));
        selector.wakeup();
    });
}` },
      { t: "note", x: "דקות שכדאי לדעת: כל עוד ה-accept לא בוצע, הסלקטור ימשיך להעיר על OP_ACCEPT ויגיש עוד ועוד משימות accept. בפועל accept על non-blocking יחזיר null למשימות המיותרות, וצריך לבדוק את זה." },
    ],
  },
  {
    id: "24c-3abc", lec: 8, official: true, pdf: C, src: "מבחן 2024 מועד ג (24-c) · שאלה 3 א–ג", pts: "25 נק׳",
    title: "BaseServer עם שני טיפוסים, Command ו-DBServer",
    q: [
      { t: "list", items: ["**(א)** עדכנו את תבנית ה-BaseServer כך שהלקוח שולח הודעה מטיפוס אחד ומקבל תשובה מטיפוס אחר. ציינו רק את השינויים. (10)", "**(ב)** השלימו את `Command` ו-`RemoteCommandInvocationProtocol` לפי התבנית המעודכנת, **בלי casting**. (10)", "**(ג)** השלימו `DBServer` שמריץ שרת פקודות על אובייקט DB, מבוסס BaseServer עם מאגר קבוע של 11 ת׳רדים. (5)"] },
    ],
    sol: [
      { t: "code", title: "א", lang: "java", src: String.raw`public interface MessageEncoderDecoder<T, R> {
    T decodeNextByte(byte nextByte);
    byte[] encode(R message);
}
public interface MessagingProtocol<T, R> {
    R process(T msg);
    boolean shouldTerminate();
}
public class ConnectionHandler<T, R> implements Runnable {
    private final MessagingProtocol<T, R> protocol;
    private final MessageEncoderDecoder<T, R> encdec;
    ...
    T nextMessage = encdec.decodeNextByte((byte) read);
    R response = protocol.process(nextMessage);
    out.write(encdec.encode(response));
}`, notes: { 2: "מפענחים הודעות מטיפוס הבקשה T.", 3: "ומקודדים תשובות מטיפוס R." } },
      { t: "code", title: "ב", lang: "java", src: String.raw`public interface Command<T> extends Serializable {
    Serializable execute(T data);
}
public class RemoteCommandInvocationProtocol<T> implements MessagingProtocol<Command<T>, Serializable> {
    private T data;
    public RemoteCommandInvocationProtocol(T data) { this.data = data; }
    public Serializable process(Command<T> msg) { return msg.execute(data); }
    public boolean shouldTerminate() { return false; }
}`, notes: { 7: "בזכות הטיפוס הנפרד לבקשה, process מקבלת ישר Command, ואין צורך ב-casting. (בפתרון הרשמי `Command` גולמי; עם `Command<T>` זה מדויק יותר.)" } },
      { t: "code", title: "ג", lang: "java", src: String.raw`class DBServer {
    public static void main(String[] args) {
        int port = Integer.parseInt(args[0]);
        final DB db = new DB();
        new FixedThreadPoolServer<>(11, port,
            () -> new RemoteCommandInvocationProtocol<DB>(db),
            () -> new ObjectEncoderDecoder()).serve();
    }
}`, notes: { 5: "בפתרון הרשמי כתוב 10, אבל השאלה מבקשת 11 ת׳רדים." } },
    ],
  },

  // ===================== Lecture 9 =====================
  {
    id: "24b-3a", lec: 9, official: false, pdf: B, src: "מבחן 2024 מועד ב (24-b) · שאלה 3 א", pts: "10 נק׳",
    title: "מודל רלציוני למחסן לוגיסטי",
    q: [
      { t: "p", x: "הגדירו מודל רלציוני (טבלאות ומפתחות, בלי קוד SQL, כתרשים כמו בכיתה) עבור:" },
      { t: "list", items: ["**מתנדב**: ת״ז, שם, גיל, האם יש רישיון נהיגה בתוקף.", "**משפחה מפונה**: שם משפחה, כתובת זמנית (מחרוזת), מספר נפשות. אין שתי משפחות עם אותו שם באותה כתובת, ו**אין מספר מזהה למשפחה**.", "**מנת מזון**: סוג מנה, כמות זמינה.", "**רכב**: מספר רכב, סוג רכב, **תאריכים** שבהם הוא זמין.", "**הזמנה**: תאריך, סוג מנה, משפחה, מתנדב אחראי."] },
    ],
    sol: [
      { t: "code", title: "suggested model", lang: "txt", src: String.raw`Volunteers   (id PK, name, age, hasLicense)
Families     (lastName, tempAddress, people,      PK = (lastName, tempAddress))
Meals        (type PK, quantity)
Vehicles     (number PK, type)
VehicleDates (vehicleNumber FK -> Vehicles.number, date,    PK = (vehicleNumber, date))
Orders       (id PK, date INDEX,
              mealType   FK -> Meals.type,
              familyName, familyAddress   FK -> Families(lastName, tempAddress),
              volunteerId FK -> Volunteers.id)`, notes: { 2: "אין מזהה למשפחה, אבל הצירוף שם+כתובת ייחודי. לכן **מפתח ראשי מורכב**.", 5: "רשימת תאריכים לכל רכב = טבלה נפרדת. אין עמודה שמחזיקה רשימה.", 6: "אפשר גם בלי id, עם מפתח מורכב, אבל אז משפחה לא תוכל להזמין את אותה מנה פעמיים באותו יום.", 9: "מפתח זר **מורכב**, כי המפתח של Families מורכב." } },
      { t: "note", x: "הפתרון הרשמי של השאלה הוא תרשים (תמונה) ולא מופיע כטקסט בקבצים, ולכן זה מודל מוצע. הוא תואם את מודל הנתונים שניתן במועד ג (Orders עם volunteer, family, type, date; Volunteers עם hasLicense)." },
    ],
  },
  {
    id: "24c-3d", lec: 9, official: true, pdf: C, src: "מבחן 2024 מועד ג (24-c) · שאלה 3 ד", pts: "10 נק׳",
    title: "שאילתת SQL דרך שרת הפקודות",
    q: [
      { t: "p", x: "על אותו מחסן לוגיסטי, השלימו את `main` של `DBClient` (אפשר להוסיף מחלקה) כך שתשלח בקשה להרצת שאילתה שמחזירה את ההזמנות שהמתנדב האחראי עליהן יכול לנהוג, ממוינות לפי תאריך בסדר עולה, עם: תאריך, סוג מנה, שם המשפחה ושם המתנדב. התוכנית ממתינה לתשובה ומדפיסה." },
    ],
    sol: [
      { t: "code", title: "official solution", lang: "java", src: String.raw`public class DBClient {
    public static void main(String[] args) throws Exception {
        RCIClient c = new RCIClient(args[0], 7777);
        c.send(new SelectCommand());
        System.out.println(c.receive());
    }
}
class SelectCommand implements Command<DB> {
    public Serializable execute(DB db) {
        return db.executeQuery(
            "SELECT Orders.date, Orders.type, Orders.family, Volunteers.name " +
            "FROM Orders INNER JOIN Volunteers ON Orders.volunteer = Volunteers.id " +
            "WHERE Volunteers.hasLicense = TRUE " +
            "ORDER BY Orders.date ASC");
    }
}`, notes: { 4: "שולחים את **הפקודה** עצמה. הלקוח לא יודע איך השרת מאחסן, הוא רק כותב את הלוגיקה.", 9: "רץ **בשרת**, על אובייקט ה-DB שלו. (בפתרון הרשמי הפרמטר נקרא data ובגוף כתוב db; כאן אחידנו.)", 12: "JOIN לפי המפתח הזר volunteer.", 13: "Selection: רק מתנדבים עם רישיון.", 14: "ArrayList היא Serializable, ולכן אפשר להחזיר אותה כתשובה." } },
    ],
  },
  {
    id: "23a-3", lec: 9, official: false, src: "מבחן יולי 2024 (אביב) מועד א · שאלה 3", pts: "34 נק׳",
    title: "חנות וירטואלית: Persistence Layer בפייתון",
    q: [
      { t: "p", x: "טבלאות: `clients(client_id PK, client_name)`, `products(product_id PK, product_name, product_price)`, `orders(order_id PK, client_id FK, product_id FK)`. נתונים: לקוחות 1 Charles Lindbergh, 2 Amelia Earhart. מוצרים 10 Toy Helicopter 100, 20 Toy Train 22. הזמנות (1,1,10), (2,1,20)." },
      { t: "list", items: ["**(א)** הגדירו DTOs, DAOs ו-Persistence Layer כמקובל.", "**(ב)** קוד שיוצר את הטבלאות וממלא את הנתונים. (7)", "**(ג)** קוד שמוסיף רשומה לכל טבלה. (7)", "**(ד)** פונקציה שמעדכנת רשומה ב-products. (6)", "**(ה)** פונקציה שמדפיסה עבור לקוח (DTO) את שמות המוצרים שהזמין: `Toy Helicopter, Toy Train`. (7)", "**(ו)** פונקציה שמחזירה ללקוח את הסכום הכולל: 122 ל-Charles, 0 ל-Amelia. (7)"] },
    ],
    sol: [
      { t: "code", title: "suggested solution", lang: "python", src: String.raw`import sqlite3, atexit

# ---------- DTOs ----------
class Client:
    def __init__(self, client_id, client_name):
        self.client_id = client_id; self.client_name = client_name
class Product:
    def __init__(self, product_id, product_name, product_price):
        self.product_id = product_id; self.product_name = product_name; self.product_price = product_price
class Order:
    def __init__(self, order_id, client_id, product_id):
        self.order_id = order_id; self.client_id = client_id; self.product_id = product_id

# ---------- DAOs ----------
class _Clients:
    def __init__(self, conn): self._conn = conn
    def insert(self, c):
        self._conn.execute("INSERT INTO clients (client_id, client_name) VALUES (?, ?)",
                           [c.client_id, c.client_name])
class _Products:
    def __init__(self, conn): self._conn = conn
    def insert(self, p):
        self._conn.execute("INSERT INTO products VALUES (?, ?, ?)",
                           [p.product_id, p.product_name, p.product_price])
    def update(self, p):
        self._conn.execute("UPDATE products SET product_name = ?, product_price = ? WHERE product_id = ?",
                           [p.product_name, p.product_price, p.product_id])
class _Orders:
    def __init__(self, conn): self._conn = conn
    def insert(self, o):
        self._conn.execute("INSERT INTO orders VALUES (?, ?, ?)", [o.order_id, o.client_id, o.product_id])

# ---------- Repository (persistence layer, singleton) ----------
class _Repository:
    def __init__(self):
        self._conn = sqlite3.connect('store.db')
        self.clients = _Clients(self._conn)
        self.products = _Products(self._conn)
        self.orders = _Orders(self._conn)
    def _close(self):
        self._conn.commit(); self._conn.close()
    def create_tables(self):
        self._conn.executescript("""
            CREATE TABLE clients  (client_id INTEGER PRIMARY KEY, client_name TEXT NOT NULL);
            CREATE TABLE products (product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL,
                                   product_price INTEGER NOT NULL);
            CREATE TABLE orders   (order_id INTEGER PRIMARY KEY,
                                   client_id INTEGER REFERENCES clients(client_id),
                                   product_id INTEGER REFERENCES products(product_id));
        """)
    def product_names_of(self, client):
        c = self._conn.cursor()
        c.execute("""SELECT products.product_name FROM orders
                     INNER JOIN products ON orders.product_id = products.product_id
                     WHERE orders.client_id = ?""", [client.client_id])
        return [row[0] for row in c.fetchall()]
    def total_of(self, client):
        c = self._conn.cursor()
        c.execute("""SELECT SUM(products.product_price) FROM orders
                     INNER JOIN products ON orders.product_id = products.product_id
                     WHERE orders.client_id = ?""", [client.client_id])
        total = c.fetchone()[0]
        return total if total is not None else 0

repo = _Repository()
atexit.register(repo._close)

# ---------- (b) create + fill ----------
repo.create_tables()
repo.clients.insert(Client(1, 'Charles Lindbergh'))
repo.clients.insert(Client(2, 'Amelia Earhart'))
repo.products.insert(Product(10, 'Toy Helicopter', 100))
repo.products.insert(Product(20, 'Toy Train', 22))
repo.orders.insert(Order(1, 1, 10))
repo.orders.insert(Order(2, 1, 20))

# ---------- (e) / (f) ----------
def print_products(client):
    print(', '.join(repo.product_names_of(client)))
def total_price(client):
    return repo.total_of(client)`, notes: { 4: "DTO לכל טבלה. שמות השדות כשמות העמודות.", 15: "DAO לכל טבלה. ה-SQL גר רק כאן.", 25: "(ד) עדכון לפי המפתח הראשי, עם `?`.", 34: "Repository: מחזיק חיבור אחד וכל ה-DAOs. בסוף הקובץ: מופע יחיד.", 53: "(ה) JOIN בין orders ל-products לפי המפתח הזר.", 63: "(ו) `SUM` מחזיר NULL (None בפייתון) כשאין שורות. Amelia לא הזמינה כלום, ולכן צריך להחזיר 0 במפורש." } },
      { t: "note", x: "אין פתרון רשמי לשאלה בקבצים. (ג) הוספת רשומה לכל טבלה היא קריאה ל-`insert` של כל DAO עם DTO חדש, למשל `repo.orders.insert(Order(3, 2, 10))`." },
    ],
  },
];
