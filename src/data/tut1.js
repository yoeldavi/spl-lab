const HELLO = String.raw`#include "func.h"

int main(int argc, char** argv) {
    printHello();
    return 0;
}`;
const FUNCH = String.raw`#pragma once
void printHello();`;
const FUNCCPP = String.raw`#include <iostream>

void printHello(){
    std::cout << "Hello world!" << std::endl;
}`;
const MAKE = String.raw`all: bin/main

bin/main: bin/hello.o bin/func.o
	@echo 'Linking'
	g++ -o bin/main bin/hello.o bin/func.o

bin/hello.o: src/hello.cpp
	g++ -g -Wall -Weffc++ -std=c++11 -c -Iheader -o bin/hello.o src/hello.cpp

bin/func.o: src/func.cpp
	g++ -g -Wall -Weffc++ -std=c++11 -c -Iheader -o bin/func.o src/func.cpp

.PHONY: clean

clean:
	@echo 'Cleaning'
	rm -f bin/*.o bin/main`;

const FILES = [
  { title: "src/hello.cpp", lang: "cpp", src: HELLO, out: "Hello world!", notes: {
    1: "ה-Preprocessor מחליף את השורה הזו בתוכן של `func.h`, ממש העתק־הדבק. כך הקומפיילר ״מכיר״ את `printHello` לפני שהיא נקראת. המירכאות אומרות: חפש קודם בתיקייה הנוכחית ובתיקיות שניתנו ב-`-I` (כאן `header`).",
    3: "נקודת הכניסה של התוכנית. ה-Linker מחפש פונקציה בשם `main` ומסמן אותה כנקודת ההתחלה. `argc` הוא מספר הארגומנטים משורת הפקודה, ו-`argv` הוא מערך של מחרוזות C (`char*`), כשהראשונה היא שם התוכנית עצמה.",
    4: "קריאה לפונקציה חופשית (לא שייכת לאף מחלקה). הקומפיילר רק בודק שהחתימה מתאימה להצהרה מ-`func.h`. הכתובת של הקוד האמיתי עדיין לא ידועה בשלב הזה. את החור הזה ממלא ה-Linker, כשהוא מחבר את `hello.o` עם `func.o`.",
    5: "בניגוד ל-Java, `main` ב-C++ מחזירה `int`. הערך עובר למערכת ההפעלה כקוד יציאה של התהליך: 0 אומר ״הסתיים בהצלחה״. (אם משמיטים את השורה הזו ב-main בלבד, הקומפיילר מוסיף `return 0` בעצמו.)",
    6: "סוף הבלוק של main. התהליך מסתיים ועובר למצב Terminated, ומערכת ההפעלה משחררת את הזיכרון שלו.",
  } },
  { title: "header/func.h", lang: "cpp", src: FUNCH, notes: {
    1: "Include guard מודרני: אומר ל-Preprocessor לכלול את הקובץ הזה פעם אחת לכל היותר בכל קובץ `.cpp`, גם אם הוא נכלל כמה פעמים בשרשרת. זה שקול ל-`#ifndef X / #define X / #endif` שמופיע בשקף 12, ומונע הגדרות כפולות ולולאות include.",
    2: "**הצהרה** (declaration) בלבד: שם, טיפוס החזרה ופרמטרים, ונקודה־פסיק. בלי גוף. אפשר להצהיר על אותה פונקציה כמה פעמים, אבל להגדיר אותה רק פעם אחת בכל התוכנית. ההצהרה מאפשרת לכל קובץ שכולל את ה-header לקרוא ל-`printHello`.",
  } },
  { title: "src/func.cpp", lang: "cpp", src: FUNCCPP, notes: {
    1: "כוללים את ספריית הקלט־פלט הסטנדרטית. הסוגריים המשולשים אומרים: חפש בתיקיות של הספרייה הסטנדרטית, לא בפרויקט. משם מגיעים `std::cout` ו-`std::endl`.",
    3: "**הגדרה** (definition) של הפונקציה: חתימה וגוף. כאן נוצר הקוד האמיתי שיישב ב-`func.o`. שימו לב שהקובץ לא כולל את `func.h`: זה עובד, אבל מומלץ לכלול, כדי שהקומפיילר יתפוס אי־התאמה בין ההצהרה להגדרה.",
    4: "`std::cout` הוא זרם הפלט הסטנדרטי (המקביל ל-`System.out`). האופרטור `<<` דוחף לתוכו את המחרוזת, ו-`std::endl` מוסיף ירידת שורה ומרוקן את ה-buffer. בפועל ההדפסה מגיעה למסך דרך System Call של מערכת ההפעלה.",
    5: "סוף הפונקציה. כי הטיפוס הוא `void`, אין ערך החזרה. מסגרת הפעולה שלה יורדת מהמחסנית והביצוע חוזר ל-main.",
  } },
  { title: "makefile", lang: "make", src: MAKE, notes: {
    1: "המטרה הראשונה בקובץ היא מה ש-`make` מריץ כשלא מציינים מטרה. `all` תלויה ב-`bin/main`, ולכן `make` לבד בונה את כל התוכנית.",
    3: "כלל: המטרה `bin/main` תלויה בשני קבצי object. אם אחד מהם לא קיים או חדש יותר מ-`bin/main`, הפקודות מתחת יורצו.",
    4: "`@` בתחילת פקודה אומר ל-make לא להדפיס את הפקודה עצמה, רק את הפלט שלה. כאן פשוט מודפס ״Linking״.",
    5: "שלב הקישור: אין `-c`, ולכן g++ מפעיל את ה-Linker. הוא מחבר את שני ה-`.o`, משלים את הכתובת של `printHello`, ומייצר קובץ הרצה בשם `bin/main` (בזכות `-o`).",
    7: "`hello.o` תלוי רק ב-`hello.cpp`. **חסר כאן `header/func.h`** כתלות: אם תשנו את ה-header, make לא יקמפל מחדש. נסו את זה בסימולטור.",
    8: "קומפילציה בלבד (`-c`), בלי קישור. `-g` מוסיף מידע ל-debugger, `-Wall -Weffc++` מפעילים אזהרות, `-std=c++11` קובע את גרסת השפה, ו-`-Iheader` מוסיף את התיקייה `header` לחיפוש של `#include`.",
    10: "אותו דבר עבור `func.cpp`. כל קובץ `.cpp` מקומפל בנפרד ל-`.o` משלו. זה בדיוק מה שמאפשר ל-make לקמפל מחדש רק את מה שהשתנה.",
    11: "אותה פקודת קומפילציה, הפעם עבור `func.cpp`. התוצאה, `bin/func.o`, מכילה את הקוד של `printHello`.",
    13: "`clean` היא לא שם של קובץ אמיתי. `.PHONY` אומר ל-make לא לחפש קובץ בשם הזה ולהריץ את הכלל תמיד. בלעדיו, אם במקרה היה קובץ בשם `clean`, make היה חושב שהמטרה מעודכנת.",
    15: "כלל בלי תלויות. מריצים אותו במפורש עם `make clean`.",
    16: "מודפס ״Cleaning״ (בלי הפקודה עצמה, בגלל ה-`@`).",
    17: "מוחק את כל קבצי ה-object ואת קובץ ההרצה. `-f` אומר: אל תתלונן אם הקבצים לא קיימים. **חשוב:** השורות מתחת לכלל חייבות להתחיל ב-Tab, לא ברווחים, אחרת make נכשל.",
  } },
];

export const TUTS = {
  1: {
    title: "תרגול 1 · PS1: מבוא ל-C++",
    short: "תרגול 1",
    file: "SPL_PS1.pptx",
    desc: "Linux וטרמינל, ההבדלים בין C++ ל-Java, header ו-cpp, ואיך קוד הופך לקובץ הרצה עם g++ ו-make. כולל סייר קוד עם הסבר לכל שורה וסימולטור make.",
    sections: [
      {
        t: "Linux והטרמינל",
        src: "שקפים 3–5",
        lead: "Linux היא פשוט מערכת הפעלה, כלומר סביבת זמן הריצה שלמדנו עליה בהרצאה 1. הטרמינל הוא הדרך לדבר איתה בטקסט, וכל פקודה שתריצו בו הופכת לתהליך.",
        analogy: "הטרמינל הוא כמו לדבר עם המלצר בלי תפריט מצויר: פחות נוח בהתחלה, אבל מהיר, מדויק ואפשר לבקש כל דבר.",
        blocks: [
          { t: "p", x: "התרגול פותח בקישור ישיר להרצאה: Linux היא **סביבת זמן ריצה** שיושבת בין התוכנות לחומרה, מנהלת תהליכים, זיכרון, קבצים והתקנים, ומספקת הפשטה. יש הרבה גרסאות (Ubuntu, Fedora, Arch), וכולן חולקות את אותו ליבה (kernel)." },
          { t: "table", head: ["פקודה", "מה היא עושה"], rows: [["`pwd`", "מדפיסה את התיקייה הנוכחית (print working directory)"], ["`ls`", "מציגה את תוכן התיקייה"], ["`cd`", "מעבר תיקייה (`cd ..` עולה רמה)"], ["`cp`", "העתקת קבצים"], ["`rm`", "מחיקת קבצים (בלי סל מיחזור!)"], ["`man`", "עזרה על כל פקודה, למשל `man g++`"]] },
          { t: "list", items: ["כלי הפיתוח שנשתמש בהם: `g++` (קומפיילר), `make` (אוטומציה), `gdb` (debugger).", "**שמות קבצים ב-Linux רגישים לאותיות גדולות וקטנות**: `Main.cpp` ו-`main.cpp` הם שני קבצים שונים, בניגוד ל-Windows.", "את המשימות מריצים בסביבת Linux: ב-Dev Container (Docker) בבית, או במכונה הווירטואלית במעבדות."] },
          { t: "note", x: "שגיאה קלאסית בהגשות: `#include \"Func.h\"` כשהקובץ נקרא `func.h`. ב-Windows זה עובד, וב-Linux של הבודק זה לא מתקמפל." },
          { t: "check", q: "הרצתם `g++` בטרמינל. במונחים של הרצאה 1, מה קרה?", a: "מערכת ההפעלה יצרה **תהליך** חדש מהתוכנית `g++` (Created → Runnable → Running), והוא רץ עד שסיים לקמפל ועבר ל-Terminated." },
        ],
      },
      {
        t: "לעבוד במעבדות המחשבים",
        src: "מסמך ״Working in the CS Lab״",
        lead: "מחשבי המעבדה מריצים רק Windows, ובתוכם יש מכונה וירטואלית של Linux בשם CS_Labs. הכלל הכי חשוב: שום דבר לא נשמר. כל מה שלא גיביתם נמחק כשאתם סוגרים.",
        flow: ["מתחברים ל-Windows עם `BGU-USERS\\שם-משתמש` וסיסמת המודל.", "פותחים Oracle VirtualBox ומפעילים את CS_Labs.", "בתוך ה-VM: `git clone` של הריפו שלכם (או הורדה מהמודל ו-`unzip`).", "בונים ומריצים: `make` ואז `./bin/myprogram`.", "לפני שעוזבים: `git add . && git commit -m ... && git push`, ובודקים ב-GitHub."],
        blocks: [
          { t: "note", title: "חשוב: שום דבר לא נשמר", x: "המחשב וה-VM מתאפסים בכל התחברות. כל קובץ שיצרתם, ב-Windows או ב-VM, נמחק כשסוגרים את ה-VM, מתנתקים, או עוברים מחשב. גבו לפני שאתם קמים." },
          { t: "code", title: "terminal (בתוך ה-VM)", lang: "sh", src: String.raw`git config --global user.name "Your Name"
git config --global user.email "your-email@post.bgu.ac.il"
git clone https://github.com/your-github-username/your-repo.git
cd your-repo
make
./bin/myprogram
gdb ./bin/myprogram
git add .
git commit -m "Describe your changes"
git push`, notes: { 1: "צריך להגדיר את זה מחדש בכל פעם, כי ה-VM מתאפס.", 3: "הריפו חייב להיות **פרטי**. כסיסמה Git מבקש Personal Access Token מ-GitHub, לא את הסיסמה של החשבון.", 5: "בונה את הפרויקט לפי ה-makefile.", 6: "`./` אומר: הרץ את הקובץ מהתיקייה הנוכחית. בלי זה ה-shell מחפש רק בתיקיות המערכת.", 7: "מריץ את התוכנית בתוך ה-debugger, שימושי לקריסות (segmentation fault).", 10: "בלי push, ה-commit קיים רק ב-VM, ויימחק איתו." } },
          { t: "list", items: ["מעבדות: בניין 34 (302, 314, 307), בניין 90 (142), בניין 92 (3, 4). צריך כרטיס סטודנט מופעל.", "Right Ctrl משחרר את העכבר והמקלדת מה-VM.", "השתמשו ב-`.gitignore` כדי לא להעלות `bin/` וקבצי `*.o`.", "ב-VM יש כבר Linux, ולכן לא צריך Dev Container."] },
        ],
      },
      {
        t: "מבנה פרויקט, ופונקציות ב-C++ לעומת Java",
        src: "שקפים 6–10",
        lead: "ב-Java כל פונקציה חייבת לשבת בתוך מחלקה. ב-C++ לא: יש ״פונקציות חופשיות״ שחיות מחוץ למחלקות, ו-main היא אחת מהן.",
        terms: [["Free function", "פונקציה שאינה חלק ממחלקה"], ["Global scope", "מחוץ לכל מחלקה ופונקציה"], ["Declaration", "חתימה בלבד"], ["Definition", "חתימה + גוף"]],
        blocks: [
          { t: "code", title: "MyProject/", lang: "sh", src: String.raw`MyProject/
├── src/        # Source files (.cpp)
├── include/    # Header files (.h)
├── bin/        # Compiled binaries
└── Makefile    # Build automation` },
          { t: "note", x: "בשקף התיקייה נקראת `include`, אבל ה-makefile של הדוגמה משתמש ב-`-Iheader`. הדגל `-I` צריך להצביע לתיקייה שבה ה-headers יושבים בפועל. אם הם ב-`include/`, כתבו `-Iinclude`." },
          { t: "code", title: "Java vs C++", lang: "cpp", src: String.raw`// Java
public class HelloWorld {
    public static void printHello() { System.out.println("Hello World!"); }
    public static void main(String[] args) { printHello(); }
}

// C++
#include <iostream>
void printHello() {                      // free function
    std::cout << "Hello World!" << std::endl;
}
int main(int argc, char** argv) {        // different signature
    printHello();
    return 0;                            // must return int
}`, notes: { 3: "ב-Java אין ברירה: גם פונקציית עזר חייבת להיות `static` בתוך מחלקה.", 9: "ב-C++ אפשר להגדיר פונקציה מחוץ לכל מחלקה. בקורס **נמנעים** מפונקציות ומשתנים ב-global scope (חוץ מ-main), כדי לשמור על קוד מודולרי.", 12: "`argc` = כמה ארגומנטים, `argv` = מערך של `char*`. מקביל ל-`String[] args` של Java, רק שב-C++ אין למערך אורך מובנה, ולכן צריך את `argc`.", 14: "הערך חוזר למערכת ההפעלה כקוד יציאה." } },
          { t: "def", h: "הצהרה מול הגדרה", x: ["**הגדרה** (definition): חתימה וגוף. `int add(int a, int b) { return a + b; }`", "**הצהרה** (declaration): חתימה ונקודה־פסיק. `int add(int, int);` (אפשר בלי שמות פרמטרים).", "מותר להצהיר כמה פעמים, אבל **להגדיר רק פעם אחת** בכל התוכנית (One Definition Rule)."] },
          { t: "check", q: "מה יקרה אם תגדירו את `printHello` (עם גוף) גם ב-`hello.cpp` וגם ב-`func.cpp`?", a: "כל קובץ יתקמפל בהצלחה לבד, כי הקומפיילר רואה קובץ אחד בכל פעם. אבל ה-**Linker** ימצא שתי הגדרות לאותה פונקציה וייכשל עם שגיאת `multiple definition`." },
        ],
      },
      {
        t: "קבצי header ו-#include",
        src: "שקפים 11–12",
        lead: "ב-Java, `import` רק אומר לקומפיילר איפה למצוא מחלקה. ב-C++, `#include` ממש מעתיק ומדביק את כל הקובץ לתוך הקובץ שלכם. לכן כוללים רק headers, ומגינים עליהם מהכללה כפולה.",
        analogy: "`#include` הוא כמו להדביק פיזית דף מתוך ספר אחר לתוך המחברת שלכם. אם תדביקו את אותו דף פעמיים, יהיו לכם שני עותקים, והקומפיילר יתלונן שהגדרתם אותו דבר פעמיים.",
        blocks: [
          { t: "def", h: "Forward declaration", x: "הצהרה על משתנה, פונקציה או מחלקה לפני שנתנו להם הגדרה מלאה. הקומפיילר משתמש בה כדי לדעת איך לייצר את הקוד (כמה מקום, איזה טיפוס חוזר), גם בלי לדעת איפה יושב הקוד האמיתי." },
          { t: "p", x: "קובץ header (`.h`) מכיל בדרך כלל הצהרות. קובץ `.cpp` מכיל את ההגדרות. כל `.cpp` שצריך להשתמש בפונקציה כולל את ה-header שלה." },
          { t: "code", title: "include guards", lang: "cpp", src: String.raw`// A.h                      // B.h
#include "B.h"                #include "A.h"
class A { };                  class B { };`, notes: { 2: "A כולל את B, ו-B כולל את A. ה-Preprocessor מדביק את B לתוך A, ובתוך B שוב את A, וחוזר חלילה. בלי הגנה זו לולאה אינסופית, ובמקרה הטוב הגדרה כפולה של `class A`." } },
          { t: "code", title: "the fix", lang: "cpp", src: String.raw`#ifndef UNIQUE_ID_class_A
#define UNIQUE_ID_class_A
#include "B.h"
class A { };
#endif

// or simply, at the top of the file:
#pragma once`, notes: { 1: "״אם עוד לא הוגדר השם הזה...״. בפעם הראשונה הוא לא מוגדר, ולכן ממשיכים.", 2: "...עכשיו מגדירים אותו. בפעם השנייה שהקובץ נכלל, התנאי בשורה 1 ייכשל ו-Preprocessor ידלג על כל מה שעד `#endif`.", 5: "סוף האזור המוגן.", 8: "אותה הגנה בשורה אחת. לא חלק מהתקן הרשמי, אבל כל הקומפיילרים המודרניים תומכים בה, והיא מה שמופיע ב-`func.h` של התרגול." } },
          { t: "trap", w: "אפשר לעשות `#include \"func.cpp\"` במקום ליצור header.", r: "זה מדביק את ה**הגדרה** לכל קובץ שכולל אותו. אם שני קבצים יעשו את זה, ה-Linker ימצא שתי הגדרות וייכשל. כלל: כוללים רק headers." },
        ],
      },
      {
        t: "טיפוסים, const, string ו-vector",
        src: "שקפים 13–17",
        lead: "הרבה ב-C++ ייראה מוכר מ-Java, אבל יש הבדלים קטנים עם השלכות גדולות: מחרוזות ניתנות לשינוי, משווים אותן עם `==`, והשמה של vector מעתיקה את כל האיברים.",
        blocks: [
          { t: "list", items: ["טיפוסים פרימיטיביים: `int`, `double`, `long`, `bool`, `char`.", "`const` ב-C++ במקום `final` של Java: `const int DAYS_PER_YEAR = 365;`", "הספרייה הסטנדרטית (STL) בנויה מ-4 חלקים: **Algorithms** (חיפוש בינארי, מיון), **Containers** (`vector`, `set`, `map`, `queue`), **Functional** (עטיפות לפונקציות), **Iterators**."] },
          { t: "table", head: ["", "Java `String`", "C++ `std::string`"], rows: [["שינוי", "Immutable", "ניתן לשינוי (`str.insert(...)`)"], ["השוואה", "`equals()`, `compareTo()`", "`==`, `<`, `>` וכו׳ (לקסיקוגרפי)"], ["תת־מחרוזת", "`substring(begin, end)`", "`substr(pos, length)`, שימו לב לפרמטר השני!"], ["שרשור", "עם כל אובייקט", "רק עם מחרוזות"]] },
          { t: "code", title: "vector", lang: "cpp", src: String.raw`#include <vector>
std::vector<int> a;        // empty vector of int
std::vector<int> b(100);   // 100 elements, all 0
a.push_back(7);            // add to the end
int n = a.back();          // last element
a.pop_back();              // remove last
size_t size = a.size();
for (size_t i = 0; i < a.size(); ++i) sum = sum + a[i];
std::vector<int> c = a;    // copies ALL elements`, notes: { 2: "בשקף כתוב `vector a;` בלי `<int>`. זה לא מתקמפל: חייבים לציין את טיפוס האיברים.", 3: "זהירות: `b(100)` עם סוגריים עגולים יוצר 100 אפסים. `b{100}` עם מסולסלים יוצר וקטור עם איבר אחד שערכו 100.", 8: "`a[i]` **לא בודק גבולות**. גישה ל-`a[a.size()]` לא תזרוק חריגה כמו ב-Java, אלא תקרא זבל מהזיכרון או תקרוס. `a.at(i)` כן בודק.", 9: "ב-C++ ‏vector הוא **ערך**, לא רפרנס. ההשמה מעתיקה את כל האיברים (Deep copy דרך `operator=`). ב-Java זה היה יוצר עוד רפרנס לאותו מערך. נחזור לזה בהרצאה 3." } },
          { t: "table", head: ["Java", "C++"], rows: [["`System.out.println(\"Hello\")`", "`std::cout << \"Hello\" << std::endl`"], ["`Scanner in = new Scanner(System.in)`", "`std::cin >> variable`"], ["`String s = \"text\"`", "`std::string s = \"text\"` (צריך `#include <string>`)"]] },
          { t: "check", q: "ב-Java: `int[] b = a; b[0] = 9;` משנה גם את `a[0]`. מה יקרה ב-C++ עם `std::vector<int> b = a; b[0] = 9;`?", a: "`a` לא ישתנה. ב-C++ ההשמה יוצרת עותק מלא של כל האיברים, ו-`b` הוא וקטור נפרד לגמרי." },
        ],
      },
      {
        t: "מקוד לקובץ הרצה: Preprocessor, Compiler, Assembler, Linker",
        src: "שקפים 18–22",
        lead: "`g++` הוא בעצם ארבעה כלים בשרשרת. הבנה של כל שלב עוזרת לפענח שגיאות: שגיאת תחביר באה מהקומפיילר, ו-`undefined reference` באה מה-Linker.",
        blocks: [
          { t: "widget", name: "compilePipe", props: { start: "cpp" } },
          { t: "table", head: ["שלב", "קלט → פלט", "שגיאה טיפוסית ממנו"], rows: [["Preprocessor", "`.cpp` → `.cpp` מורחב (בלי הערות, עם כל ה-includes)", "`func.h: No such file or directory`"], ["Compiler", "קוד מקור → אסמבלי", "`expected ';' before ...`, טיפוסים לא תואמים"], ["Assembler", "אסמבלי → `.o`", "כמעט אף פעם לא רואים"], ["Linker", "כמה `.o` + ספריות `.a` → קובץ הרצה", "`undefined reference to printHello()`, `multiple definition`"]] },
          { t: "table", head: ["", "Java", "C++"], rows: [["Compiler", "רק קומפילציה ל-bytecode. אין אסמבלר כי זה לא מעבד אמיתי.", "Preprocessing + Compilation + Assembly כברירת מחדל"], ["Linker", "בזמן ריצה: Class Loader טוען מחלקה כשהיא נדרשת", "לפני הריצה: מחבר את כל ה-`.o` לקובץ אחד"]] },
          { t: "bts", x: "זה בדיוק ההבדל מהרצאה 1: C++ מחליטה כמעט הכול בזמן קומפילציה (כולל מיקום כל שדה במחלקה), ו-Java דוחה החלטות לזמן ריצה. לכן קובץ C++ רץ רק על מערכת ההפעלה שעבורה קומפל." },
          { t: "check", q: "שכחתם לכלול את `func.o` בפקודת הקישור. באיזה שלב תיכשלו, ומה תהיה ההודעה?", a: "בשלב ה-**Linker**. הקומפילציה של `hello.cpp` הצליחה כי ההצהרה מ-`func.h` הספיקה, אבל ה-Linker לא מוצא את הקוד של `printHello` ומדפיס `undefined reference to printHello()`." },
        ],
      },
      {
        t: "קומפילציה ידנית ודגלי g++",
        src: "שקפים 24–26",
        lead: "לפני שנותנים ל-make לעשות את העבודה, כדאי לעשות אותה פעם אחת ביד: לקמפל כל קובץ ל-`.o`, לקשר, ולהריץ.",
        blocks: [
          { t: "code", title: "terminal", lang: "sh", src: String.raw`cd ~/workspace/HelloWorld
rm -f bin/*
g++ -g -Wall -Weffc++ -std=c++11 -c -Iinclude -o bin/HelloWorld.o src/HelloWorld.cpp
g++ -g -Wall -Weffc++ -std=c++11 -c -Iinclude -o bin/Run.o src/Run.cpp
g++ -o bin/hello bin/HelloWorld.o bin/Run.o
./bin/hello`, out: "Hello World!", notes: { 2: "Clean: מוחקים תוצרים ישנים כדי להתחיל נקי.", 3: "קומפילציה של הקובץ הראשון ל-object בלבד (`-c`). לא מקמפלים header בנפרד: הוא נכנס דרך `#include`.", 4: "אותו דבר לקובץ השני. כל `.cpp` מתקמפל בנפרד ולא יודע כלום על השני, חוץ ממה שה-headers מספרים לו.", 5: "קישור: בלי `-c`, ולכן g++ מפעיל את ה-Linker ויוצר את `bin/hello`.", 6: "הרצה. מערכת ההפעלה יוצרת תהליך מהקובץ." } },
          { t: "table", head: ["דגל", "משמעות"], rows: [["`-o file`", "שם קובץ הפלט (ברירת מחדל: `a.out`)"], ["`-c`", "קמפל בלבד, בלי לקשר. יוצא קובץ `.o` לכל `.cpp`"], ["`-I dir`", "הוסף תיקייה לחיפוש headers"], ["`-L dir` / `-l lib`", "תיקייה לחיפוש ספריות / ספרייה לקשר"], ["`-g`", "מידע ל-debugger (gdb)"], ["`-Wall`, `-Weffc++`", "כל האזהרות, ואזהרות לפי הספר Effective C++"], ["`-std=c++11`", "גרסת השפה"], ["`-O`", "אופטימיזציה"]] },
          { t: "tip", x: "תתייחסו לאזהרות של `-Wall -Weffc++` כאל שגיאות. רוב הבאגים של זיכרון בהרצאה 3 (למשל מחלקה עם מצביע בלי Copy Constructor) מתגלים קודם כאזהרה של `-Weffc++`." },
        ],
      },
      {
        t: "Make ו-Makefile",
        src: "שקפים 27–33",
        lead: "בפרויקט עם 30 קבצים לא תרצו לקמפל הכול מחדש בכל שינוי. make שומר גרף של ״מי תלוי במי״ ומקמפל רק את מה שהתיישן.",
        analogy: "כמו מתכון עם שלבים: אם החלפתם רק את הרוטב, לא צריך לאפות שוב את הבצק. make בודק מה השתנה ומכין מחדש רק את מה שתלוי בזה.",
        flow: ["מטרה T1 תלויה ב-D1 וב-D2.", "אם D1 או D2 לא קיימים, בונים אותם קודם (רקורסיבית).", "אם אחד מהם חדש יותר מ-T1, בונים מחדש את T1.", "אחרת T1 מעודכן, ולא עושים כלום."],
        blocks: [
          { t: "code", title: "makefile", lang: "make", src: String.raw`# target: dependencies
#     command   <- must start with a TAB
all: bin/main` },
          { t: "list", items: ["`make` בלי פרמטרים מריץ את **המטרה הראשונה** בקובץ. לכן היא צריכה לבנות הכול (`all`).", "שורות הפקודה חייבות להתחיל ב-**Tab**. רווחים יגרמו לשגיאה `missing separator`.", "`.PHONY: clean` מסמן ש-`clean` אינו קובץ.", "אפשר להגדיר משתנים: `CC = g++`, `CFLAGS = -g -Wall -Weffc++ -std=c++11`, ולהשתמש ב-`$(CC) $(CFLAGS)`. כך משנים דגל במקום אחד."] },
          { t: "widget", name: "makeSim" },
          { t: "check", q: "שיניתם רק את `func.cpp` והרצתם `make`. אילו פקודות ירוצו?", a: "קומפילציה של `func.cpp` ל-`bin/func.o` (כי הוא חדש מה-`.o`), ואז קישור מחדש של `bin/main` (כי `func.o` חדש ממנו). `hello.cpp` לא יקומפל מחדש." },
        ],
      },
      {
        t: "סייר הקוד: קבצי התרגול שורה אחר שורה",
        src: "hello.cpp · func.h · func.cpp · makefile",
        lead: "ארבעת הקבצים שהועלו מהתרגול מרכיבים פרויקט שלם וקטן. לחצו על כל שורה מסומנת כדי לראות מה היא עושה ומה קורה מאחורי הקלעים.",
        blocks: [
          { t: "widget", name: "files", props: { files: FILES } },
          { t: "note", x: "ה-makefile מצפה ל-`src/hello.cpp`, `src/func.cpp` ול-`func.h` בתיקייה `header/` (בגלל `-Iheader`). אם תשימו את `func.h` ב-`include/` כמו בשקף 6, תצטרכו לשנות את הדגל ל-`-Iinclude`." },
          { t: "check", q: "מה בדיוק נמצא בתוך `bin/hello.o` אחרי הקומפילציה, ומה חסר בו?", a: "קוד המכונה של `main`, עם ״חור״ במקום הכתובת של `printHello`. רק אחרי שה-Linker מחבר אותו עם `bin/func.o` החור מתמלא, ונוצר `bin/main` שאפשר להריץ." },
        ],
      },
    ],
  },
};
