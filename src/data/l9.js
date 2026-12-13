export default {
  n: 9,
  title: "בסיסי נתונים, SQL ו-Python",
  sub: "למה קבצים לא מספיקים, המודל הרלציוני, SQL (הגדרה, JOIN, OUTER JOIN), ותבנית Persistence עם DTO, DAO ו-Repository בפייתון.",
  lecDesc: "מאחסון בזיכרון לבסיס נתונים: איך מתרגמים מחלקות לטבלאות, איך שולפים עם JOIN, ואיך מפרידים בקוד בין הלוגיקה לגישה לנתונים.",
  file: "lecture-910.pdf",
  pdf: "assets/pdf/lectures/lecture-9.pdf",
  pages: "143–164",
  readings: ["Persistence Data Storage", "Application Persistence Design Patterns"],
  labIntro: "במבחנים: ״הגדירו מודל רלציוני (טבלאות ומפתחות) ושרטטו כמו בכיתה״, ״כתבו שאילתת SQL עם JOIN״, ו״כתבו בפייתון DTO, DAO ו-Repository, צרו טבלאות, הוסיפו, עדכנו ושלפו״. ההרצאה האחרונה כוללת גם חזרה על כל הקורס.",
  topics: [
    {
      t: "למה לא מספיק לשמור בזיכרון או בקבצים",
      lead: "מידע בזיכרון נעלם כשהתהליך נגמר, ולא תמיד נכנס ל-RAM. קבצים פותרים את זה, אבל אז כל שאילתה, עדכון, מקביליות וטרנזקציה הם בעיה שלכם. DBMS היא סביבת ריצה שמתמחה בדיוק בזה.",
      analogy: "רשימות על פתקים בארון (קבצים) מול ספרן עם קטלוג (DBMS). שניהם שומרים מידע, אבל רק אחד יודע לענות מהר על ״כל ספרי המדע הבדיוני משנות ה-80״, ולטפל בעשרה אנשים ששואלים בו־זמנית.",
      terms: [["DBMS", "DataBase Management System"], ["Transaction", "סדרת פעולות שמצליחה כולה או מתבטלת כולה"]],
      blocks: [
        { t: "table", head: ["", "בזיכרון (מחלקות Java)", "קבצים (serialization, JSON)", "DBMS"], rows: [["שרידות", "נעלם בסוף התהליך", "נשמר", "נשמר"], ["גודל", "מוגבל ל-RAM", "גדול", "גדול"], ["שליפה לפי תכונה", "קל", "קשה: הכול מפוזר כבתים", "SQL"], ["עדכון קבוצתי", "קל", "קשה", "`UPDATE ... WHERE`"], ["כמה תהליכים במקביל", "לא רלוונטי", "צריך לממש נעילות לבד", "מובנה"], ["טרנזקציות", "–", "צריך לממש לבד", "מובנה"]] },
        { t: "p", x: "בדיוק כמו מערכת ההפעלה וה-JVM, ה-DBMS היא **סביבת ריצה**: מספקת הפשטה (לא תלויה בשפה, במערכת הקבצים או בטכנולוגיית האחסון), ממשקים נוחים ואופטימיזציות. דוגמאות: MySQL, SQL Server, Oracle. בקורס לא עוסקים במימוש שלה, אלא בשימוש בה." },
        { t: "list", items: ["ניהול בטיחות", "ניהול טרנזקציות", "שליפת נתונים: ביצוע שאילתות ואופטימיזציה", "פעולות על נתונים: הוספה, עדכון, מחיקה", "גישה לקבצים ולדיסק"] },
      ],
    },
    {
      t: "המודל הרלציוני",
      lead: "המידע מאורגן בטבלאות. לכל טבלה עמודות עם טיפוס ואילוצים. קשרים בין טבלאות נעשים עם מפתח זר: עמודה שהערך שלה חייב להופיע בטבלה אחרת.",
      terms: [["Relation", "טבלה"], ["Attribute", "עמודה"], ["Record", "שורה"], ["Primary key", "ייחודי + אינדקס, מזהה כל שורה"], ["Foreign key", "קשר לטבלה אחרת"], ["Index", "מבנה לגישה מהירה לפי עמודה"]],
      blocks: [
        { t: "p", x: "מודל נתונים הוא תיאור מופשט של מידע, בלי תלות באחסון ובמימוש. יש כמה סוגים: **רלציוני** (טבלאות), **key-value** (״HashMap על הדיסק״: Redis, S3), ו**מונחה עצמים** (DynamoDB). בקורס: רלציוני." },
        { t: "h", x: "שני סוגי אילוצים" },
        { t: "list", items: ["**מקומיים**: טיפוס, תחום ערכים, `UNIQUE` (אין שני סטודנטים עם אותה ת״ז), `NOT NULL` (לכל סטודנט יש שם).", "**חוצי טבלאות**: **מפתח זר**. השדה ״מחלקה״ בטבלת הסטודנטים חייב להכיל מחלקה שקיימת בטבלת המחלקות."] },
        { t: "p", x: "**אינדקס** הופך גישה לפי עמודה ליעילה, כמו האינדקס בסוף ספר. לא מגדירים הכול כאינדקס, רק עמודות שבאמת שולפים לפיהן." },
        { t: "h", x: "פעולות" },
        { t: "list", items: ["הוספה, עדכון ומחיקה של רשומות.", "**Selection**: חלק מהשורות (סטודנטים משנה א׳).", "**Projection**: חלק מהעמודות (רק שם ומחלקה).", "פעולות קבוצה: איחוד, חיתוך, משלים, מכפלה קרטזית.", "**Join**: הפעולה המרכזית. Selection + Projection + Cross Product."] },
      ],
    },
    {
      t: "ממחלקות לטבלאות",
      lead: "כדי לעצב מודל, מתחילים ממה שמכירים: עיצוב מונחה עצמים. כל מחלקה הופכת לטבלה, כל שדה לעמודה, שדה מטיפוס אובייקט למפתח זר, ורשימה עם יחס רבים-לרבים לטבלת ביניים.",
      flow: ["**מחלקה** ← טבלה.", "**שדה** ← עמודה עם טיפוס מתאים. אם צריך ייחודיות או ערך חובה: `UNIQUE` / `NOT NULL`.", "**שדה מטיפוס אובייקט** ← טבלה נפרדת + מפתח זר. (אחרת היינו משכפלים את כל השדות שלו בכל שורה.)", "**רשימה ביחס many-to-many** ← טבלת ביניים שממפה מפתח מטבלה אחת למפתח בטבלה השנייה.", "**אינדקס** לעמודות שעל פיהן שולפים.", "**בכל טבלה מפתח ראשי**: עמודה (או כמה) ייחודית ומאונדקסת, כדי שתמיד תהיה דרך חד־משמעית ויעילה לשלוף."],
      blocks: [
        { t: "code", title: "the lecture's model", lang: "txt", src: String.raw`Students        (id PK, name INDEX, login UNIQUE, deptId FK -> Departments.id)
Departments     (id PK, name UNIQUE INDEX, building)
Courses         (id PK, name UNIQUE INDEX, level)
StudentsCourses (studId FK, courseId FK, year INDEX, grade,  PK = (studId, courseId, year))`, notes: { 1: "deptId הוא ״מצביע״ לטבלת המחלקות. במחלקה Java זה היה שדה `Department dept`.", 4: "טבלת ביניים: סטודנט לומד הרבה קורסים, קורס נלמד ע״י הרבה סטודנטים. המפתח הראשי מורכב משלוש עמודות, כי אותו סטודנט יכול לקחת אותו קורס בשנים שונות." } },
        { t: "table", head: ["Students", "", "", ""], rows: [["**id**", "**name**", "**login**", "**deptId**"], ["17", "Dinna", "din", "201"], ["89", "Danny", "dan", "202"], ["5", "Ringo", "ring", "202"]] },
        { t: "exam", x: "מבחן 2024 מועד ב: מחסן לוגיסטי למפונים. מתנדב, משפחה מפונה (שימו לב: ״אין מספר מזהה למשפחה״, ואין שתי משפחות עם אותו שם באותה כתובת, ולכן **מפתח ראשי מורכב** משם וכתובת), מנת מזון, רכב עם **תאריכים** שבהם הוא זמין (רשימה ← טבלה נפרדת), והזמנה שמפנה לכל השאר במפתחות זרים." },
        { t: "check", q: "לרכב יש ״רשימת תאריכים שבהם הוא זמין״. איך מייצגים את זה?", a: "טבלה נפרדת, למשל `VehicleAvailability(vehicleNumber FK, date)`, עם מפתח ראשי מורכב משתי העמודות. בטבלה רלציונית אין עמודה שמחזיקה רשימה." },
      ],
    },
    {
      t: "SQL: הגדרת המודל והכנסת נתונים",
      lead: "SQL היא שפת הממשק בין אפליקציות ל-DBMS, וכל מערכת אמורה לתמוך בה. יש בה שני חלקים: הגדרת המבנה (DDL) ופעולות על הנתונים (DML).",
      blocks: [
        { t: "code", title: "DDL", lang: "sql", src: String.raw`CREATE TABLE Departments (Id INTEGER PRIMARY KEY,
                          Name VARCHAR(20) UNIQUE NOT NULL,
                          Building INTEGER);
CREATE TABLE Students (Id INTEGER PRIMARY KEY,
                       Name VARCHAR(20) NOT NULL,
                       Login VARCHAR(10) UNIQUE,
                       DeptId INTEGER,
                       FOREIGN KEY (DeptId) REFERENCES Departments(Id));
CREATE INDEX idx_students_name ON Students(Name);
CREATE TABLE StudentsCourses (StudId INTEGER, CourseId INTEGER, Year INTEGER, Grade INTEGER,
                              PRIMARY KEY (StudId, CourseId, Year),
                              FOREIGN KEY (StudId) REFERENCES Students(Id),
                              FOREIGN KEY (CourseId) REFERENCES Courses(Id));`, notes: { 8: "בשקף כתוב `REFERENCE`, אבל מילת המפתח היא `REFERENCES`.", 9: "אינדקס על שם, כי שולפים סטודנטים לפי שם הרבה." } },
        { t: "code", title: "DML: insert", lang: "sql", src: String.raw`INSERT INTO Students(Id,Name,Login,DeptId) VALUES(17,'Dina','din',201);  -- fails!
INSERT INTO Departments(Id,Name,Building) VALUES(201,'math',58);
INSERT INTO Departments(Id,Name,Building) VALUES(202,'cs',37);
INSERT INTO Students(Id,Name,Login,DeptId) VALUES(17,'Dina','din',201);  -- ok
INSERT INTO Students(Id, DeptId) VALUES(5, 202);                          -- fails!
INSERT INTO Students(Id, Name, DeptId) VALUES(5, 'Ringo', 202);           -- ok, Login is NULL`, notes: { 1: "המפתח הזר דורש שמחלקה 201 תהיה קיימת. היא עוד לא קיימת, ולכן הפעולה נכשלת.", 5: "Name מוגדר `NOT NULL`.", 6: "Login לא קיבל ערך, ולכן NULL. זה מותר, כי לא דרשנו NOT NULL. UNIQUE מתיר כמה NULL." } },
        { t: "code", title: "update / delete", lang: "sql", src: String.raw`UPDATE Students SET Login = 'ring';                      -- fails (UNIQUE), and is also wrong
UPDATE Students SET Login = 'ring' WHERE Name = 'Ringo';
DELETE FROM StudentsCourses WHERE Year < 1900;`, notes: { 1: "בלי WHERE משנים את **כל** השורות. כאן זה נכשל בגלל ה-UNIQUE, אבל בטבלה בלי אילוץ זה היה מצליח ומשמיד מידע." } },
      ],
    },
    {
      t: "שאילתות: SELECT, JOIN, WHERE, ORDER BY",
      lead: "`SELECT` אומר אילו עמודות. `FROM` אומר מאילו טבלאות. בלי תנאי התאמה, המנוע מחזיר מכפלה קרטזית: כל שורה עם כל שורה. `JOIN ... ON` מוסיף את תנאי ההתאמה, ובדרך כלל הוא בדיוק המפתח הזר.",
      blocks: [
        { t: "code", title: "the wrong query", lang: "sql", src: String.raw`SELECT Students.Name, Courses.Name, StudentsCourses.Grade
FROM Students, Courses, StudentsCourses`, notes: { 2: "3 סטודנטים × 3 קורסים × 4 ציונים = 36 שורות, רובן שטויות (Ringo ב-infi עם 90). אין שום קשר בין השורות." } },
        { t: "code", title: "with JOIN", lang: "sql", src: String.raw`SELECT Students.Name, Courses.Name, StudentsCourses.Grade
FROM (Students INNER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)
     INNER JOIN Courses ON StudentsCourses.CourseId = Courses.Id
WHERE Students.DeptId = 201
ORDER BY Students.Name ASC, StudentsCourses.Grade DESC`, notes: { 2: "מחברים כל ציון לסטודנט שלו, לפי המפתח הזר.", 3: "ואת התוצאה לקורס שלו.", 4: "**Selection**: רק חלק מהשורות.", 5: "מיון: לפי שם בסדר עולה, ובתוך אותו שם לפי ציון בסדר יורד. ברירת המחדל: לפי המפתח הראשי." } },
        { t: "widget", name: "sqlJoin" },
        { t: "p", x: "אם יודעים רק את **שם** המחלקה, צריך עוד JOIN עם Departments: `INNER JOIN Departments ON Students.DeptId = Departments.Id WHERE Departments.Name = 'math'`." },
        { t: "check", q: "למה במודל הרלציוני כמעט כל שליפה דורשת JOIN?", a: "כי המידע מאוחסן בצורה קומפקטית: כל נתון מופיע פעם אחת, וטבלאות מתייחסות זו לזו רק דרך מפתחות. כדי לקבל ״שם סטודנט + שם קורס + ציון״ צריך לחבר מחדש את מה שפוצל." },
      ],
    },
    {
      t: "OUTER JOIN ו-UNION",
      lead: "INNER JOIN מעיף כל שורה שאין לה התאמה. Ringo לא לומד שום קורס, ולכן הוא נעלם. ppl שאף אחד לא לומד, נעלם. OUTER JOIN שומר את כל השורות מצד אחד, ומשלים NULL כשאין התאמה.",
      blocks: [
        { t: "table", head: ["רוצים", "JOIN"], rows: [["כל הקורסים, גם בלי סטודנטים", "`... RIGHT OUTER JOIN Courses ON ...` (Courses בצד ימין)"], ["כל הסטודנטים, גם בלי קורסים", "`Students LEFT OUTER JOIN StudentsCourses ON ...`"], ["את שניהם", "`UNION` של שתי השאילתות"]] },
        { t: "code", title: "both, without duplicates", lang: "sql", src: String.raw`SELECT Students.Name, Courses.Name, StudentsCourses.Grade
FROM (Students INNER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)
     RIGHT OUTER JOIN Courses ON StudentsCourses.CourseId = Courses.Id
UNION
SELECT Students.Name, Courses.Name, StudentsCourses.Grade
FROM (Students LEFT OUTER JOIN StudentsCourses ON Students.Id = StudentsCourses.StudId)
     LEFT OUTER JOIN Courses ON StudentsCourses.CourseId = Courses.Id
WHERE Courses.Name IS NULL`, out: "Dinna  infi  70\nDinna  spl   90\nDanny  infi  80\nDanny  spl   85\nNULL   ppl   NULL\nRingo  NULL  NULL", notes: { 7: "בשקף ה-JOIN השני כאן הוא `INNER`. אבל ל-Ringo אין שורה ב-StudentsCourses, ולכן INNER JOIN עם Courses היה מעיף אותו שוב. צריך LEFT OUTER גם כאן.", 8: "השאילתה השנייה מחזירה רק את מה שחסר בראשונה: סטודנטים בלי קורס." } },
        { t: "check", q: "כמה שורות מחזיר `Students LEFT OUTER JOIN StudentsCourses` על הנתונים מההרצאה?", a: "5: ארבעת הציונים (שתי שורות ל-Dinna ושתיים ל-Danny), ועוד שורה ל-Ringo עם NULL." },
      ],
    },
    {
      t: "Python ו-sqlite3 בקצרה",
      lead: "Python היא שפת סקריפט: מפרש מריץ שורה אחרי שורה, בלי קומפילציה מראש. אין הצהרת טיפוסים, ולמשתנה יש טיפוס לפי הערך הנוכחי שלו. שגיאות טיפוסים מתגלות רק בזמן ריצה.",
      blocks: [
        { t: "list", items: ["`x = 3` ואחר כך `x = 'abc'`: מותר. הטיפוס של x משתנה.", "יש OOP: מחלקות, `__init__` כבנאי, `self` במקום `this`, ירושה ופולימורפיזם. האובייקטים ב-Heap, וה-GC מנקה.", "`if __name__ == '__main__':` מונע הרצה של הקוד הראשי כשעושים `import` לקובץ.", "נוחה לכתיבה, פחות לקריאה, ופחות יעילה בהרצה.", "חבילת `sqlite3`: בסיס נתונים שלם בקובץ אחד, נוח מאוד לקורס."] },
        { t: "code", title: "sqlite3 basics", lang: "python", src: String.raw`import sqlite3, atexit
_conn = sqlite3.connect('grades.db')
def _close_db():
    _conn.commit()
    _conn.close()
atexit.register(_close_db)
_conn.execute("INSERT INTO students (id, name) VALUES (?, ?)", [id, name])
c = _conn.cursor()
c.execute("SELECT expected_output FROM assignments WHERE num = ?", [num])
expected = c.fetchone()[0]`, notes: { 2: "פותח (או יוצר) את קובץ בסיס הנתונים.", 6: "פונקציה שתרוץ כשהמפרש מסתיים: שומרים (commit) וסוגרים.", 7: "**`?` ופרמטרים**, לא שרשור מחרוזות. כך הספרייה מטפלת בגרשיים, ומונעים SQL Injection.", 10: "`fetchone()` מחזיר שורה אחת כ-tuple. `[0]` היא העמודה הראשונה." } },
      ],
    },
    {
      t: "Persistence Layer: DTO, DAO ו-Repository",
      lead: "אפליקציה שבודקת תרגילים ושומרת ציונים. בניסיון הראשון ה-SQL מעורבב עם הלוגיקה. ההרצאה משפרת את זה בארבעה שלבים, עד שכבת גישה לנתונים כללית, שבה הלוגיקה עובדת רק עם אובייקטים.",
      terms: [["DTO", "Data Transfer Object: אובייקט שמייצג שורה"], ["DAO", "Data Access Object: insert/find לטבלה אחת"], ["Repository", "מחזיק את החיבור ואת כל ה-DAO"], ["Singleton", "מופע יחיד"]],
      flow: ["**ניסיון 1**: הכול בקובץ אחד. שינוי בחישוב הציון נוגע בקוד ה-SQL, ושימוש חוזר בחלק אחד גורר את השני.", "**ניסיון 2**: שכבת persistence נפרדת (Singleton), עם מתודות כמו `get_assignment_expected_output`. אבל המתודות ספציפיות מדי: כל צורך חדש של הלוגיקה = מתודה חדשה בשכבה.", "**ניסיון 3**: DTO לכל טבלה, DAO לכל טבלה עם `insert(dto)` ו-`find(...)`, ו-Repository שמחזיק את כולם. הלוגיקה עובדת רק עם אובייקטים.", "**ניסיון 4**: DAO **גנרי** אחד שמקבל את מחלקת ה-DTO ובונה את ה-SQL לפי שמות השדות (ORM)."],
      blocks: [
        { t: "code", title: "attempt 3: DTO + DAO + Repository", lang: "python", src: String.raw`class Student(object):                      # DTO
    def __init__(self, id, name):
        self.id = id
        self.name = name

class _Students:                             # DAO
    def __init__(self, conn):
        self._conn = conn
    def insert(self, student):
        self._conn.execute("INSERT INTO students (id, name) VALUES (?, ?)",
                           [student.id, student.name])
    def find(self, student_id):
        c = self._conn.cursor()
        c.execute("SELECT id, name FROM students WHERE id = ?", [student_id])
        return Student(*c.fetchone())

class _Repository(object):
    def __init__(self):
        self._conn = sqlite3.connect('grades.db')
        self.students = _Students(self._conn)
        self.assignments = _Assignments(self._conn)
        self.grades = _Grades(self._conn)
    def _close(self):
        self._conn.commit()
        self._conn.close()

repo = _Repository()                         # singleton
atexit.register(repo._close)`, notes: { 1: "DTO: רק שדות, בלי לוגיקה ובלי SQL. השמות תואמים לעמודות.", 6: "קו תחתון בתחילת השם: ״פרטי״ במוסכמה של Python. מבחוץ ניגשים רק דרך repo.", 15: "`*` פורש את ה-tuple לארגומנטים: `Student(17, 'Dinna')`.", 21: "כל ה-DAO חולקים חיבור אחד.", 27: "מופע יחיד ברמת המודול. כל מי שעושה `from persistence import repo` מקבל את אותו אובייקט." } },
        { t: "code", title: "the logic only sees objects", lang: "python", src: String.raw`def print_grades():
    for grade in repo.grades.find_all():
        student = repo.students.find(grade.student_id)
        print('grade of student {} on assignment {} is {}'.format(
              student.name, grade.assignment_num, grade.grade))` },
        { t: "code", title: "attempt 4: a generic DAO", lang: "python", src: String.raw`class Dao(object):
    def __init__(self, dto_type, conn):
        self._conn = conn
        self._dto_type = dto_type
        self._table_name = dto_type.__name__.lower() + 's'
    def insert(self, dto_instance):
        ins_dict = vars(dto_instance)                 # {'id': 3, 'name': 'danny'}
        column_names = ','.join(ins_dict.keys())
        params = list(ins_dict.values())
        qmarks = ','.join(['?'] * len(ins_dict))
        stmt = 'INSERT INTO {} ({}) VALUES ({})'.format(self._table_name, column_names, qmarks)
        self._conn.execute(stmt, params)
    def find(self, **keyvals):
        column_names = list(keyvals.keys())
        params = list(keyvals.values())
        stmt = 'SELECT * FROM {} WHERE {}'.format(self._table_name,
                ' AND '.join([col + '=?' for col in column_names]))
        c = self._conn.cursor()
        c.execute(stmt, params)
        return orm(c, self._dto_type)`, notes: { 5: "הנחה: שם הטבלה הוא שם המחלקה באותיות קטנות + s. `Student` ← `students`.", 7: "`vars` מחזיר את השדות של האובייקט כמילון.", 11: "שמות הטבלה והעמודות נכנסים עם format (הם מגיעים מהקוד שלנו). **הערכים** נכנסים רק עם `?`.", 20: "`orm` (ב-dbtools) ממפה כל שורה לבנאי של ה-DTO, לפי שמות הפרמטרים של `__init__` מול שמות העמודות של ה-cursor." } },
        { t: "exam", x: "מבחן יולי 2024, שאלה 3: חנות עם clients, products, orders. ״הגדירו DTOs ו-DAOs ואת ה-persistence layer, צרו את הטבלאות, הוסיפו רשומה לכל טבלה, עדכנו מוצר, והדפיסו את שמות המוצרים והסכום הכולל של לקוח״. הסכום: `SELECT SUM(products.price) FROM orders INNER JOIN products ON ... WHERE orders.client_id = ?`, ולשים לב שלקוח בלי הזמנות צריך לקבל 0 ולא None." },
      ],
    },
    {
      t: "חזרה: כל הקורס על עמוד אחד",
      lead: "ההרצאה האחרונה מסתיימת בסיכום של כל הנושאים ובכל תבניות העיצוב שנלמדו. טוב לעבור על הרשימה הזו לפני המבחן ולבדוק שאתם יכולים להסביר כל שורה.",
      blocks: [
        { t: "table", head: ["תחום", "נושאים", "תבניות עיצוב"], rows: [
          ["**זיכרון**", "חומרה ומערכת הפעלה, Stack/Heap, משתנים (ערך, כתובת, reference), העברה והחזרה, const, אובייקטים (מבנה, אתחול, הריסה, העתקה, השמה), ירושה ופולימורפיזם, static/dynamic binding", "Rule of 5, Factory, Singleton, Smart pointer, Double dispatch"],
          ["**מקביליות**", "ת׳רד, אינווריאנטה ותנאי התחלה וסיום, בטיחות ונכונות, Immutable, Snapshot, synchronized, CAS, Semaphore, ReaderWriter, Try & Fail, wait/notify, Liveness", "Immutable object, Synchronized class (מלא/חלקי), CAS, Versioned Iterator, Guarded suspension (wait-notify), Semaphore, Reader-Writer"],
          ["**תקשורת**", "שכבת הטרנספורט, TCP/UDP, תבנית שרת: Encoding-Framing, Protocol, ConnectionHandler, מודלי מקביליות (Single, Per client, Pool, Reactor), שרת פקודות", "BaseServer, Reactor, ActorThreadPool, Remote-Command-Invocation"],
          ["**בסיסי נתונים**", "עיצוב מודל נתונים, SQL, אפליקציה עם לוגיקה ושמירה", "Application persistence (DTO, DAO, Repository)"],
        ] },
        { t: "tip", x: "מבנה המבחנים ב-2024 היה קבוע: שאלה 1 זיכרון ב-C++ (כ-35 נק׳), שאלה 2 מקביליות ב-Java (כ-30 נק׳), שאלה 3 תקשורת ובסיסי נתונים (כ-35 נק׳). אפשר לענות ״לא יודע״ על סעיף שלם ולקבל 20% מהניקוד שלו." },
      ],
    },
  ],
  mcq: [
    { q: "מה **לא** יתרון של DBMS על פני קבצים?", o: ["שליפה לפי תכונה", "טרנזקציות", "תמיכה מובנית בגישה מקבילית", "המידע לא תופס מקום בדיסק"], a: 3, why: "גם DBMS שומרת על הדיסק. היתרונות הם בשליפה, עדכון, מקביליות וטרנזקציות." },
    { q: "איך מייצגים יחס many-to-many בין סטודנטים לקורסים?", o: ["עמודה ברשימה בטבלת הסטודנטים", "טבלת ביניים עם שני מפתחות זרים", "מפתח זר בטבלת הקורסים", "אי אפשר במודל רלציוני"], a: 1, why: "StudentsCourses ממפה studId ל-courseId. אין עמודה שמחזיקה רשימה." },
    { q: "`INSERT INTO Students(Id,DeptId) VALUES(5,202)` נכשלת. למה?", o: ["202 לא קיים", "Name מוגדר NOT NULL", "Id לא ייחודי", "חסר Login"], a: 1, why: "Name הוא NOT NULL. Login מותר להיות NULL." },
    { q: "מה מחזירה שאילתה עם `FROM A, B` בלי שום תנאי?", o: ["רק שורות תואמות", "מכפלה קרטזית: כל שורה מ-A עם כל שורה מ-B", "שגיאה", "רק את A"], a: 1, why: "בלי JOIN ... ON או WHERE אין תנאי התאמה." },
    { q: "רוצים את כל הקורסים, כולל קורס שאף סטודנט לא לומד. איזה JOIN?", o: ["INNER JOIN", "OUTER JOIN שמשאיר את כל השורות מהצד של Courses", "CROSS JOIN", "UNION בלבד"], a: 1, why: "OUTER JOIN שומר את הצד המבוקש וממלא NULL." },
    { q: "מה התפקיד של DTO?", o: ["להריץ שאילתות", "לייצג שורה מטבלה כאובייקט, בלי לוגיקה ובלי SQL", "לנהל את החיבור", "ליצור טבלאות"], a: 1, why: "DAO מריץ שאילתות, Repository מחזיק את החיבור, DTO הוא רק נתונים." },
    { q: "למה משתמשים ב-`?` ב-`execute(\"... WHERE id = ?\", [x])` ולא ב-format?", o: ["זה מהיר יותר", "הספרייה מטפלת בערכים בבטחה ומונעת SQL Injection", "Python לא תומך ב-format", "אין הבדל"], a: 1, why: "ערכים מהמשתמש לא אמורים להפוך לחלק מקוד ה-SQL." },
    { q: "מה החיסרון של ניסיון 2 (שכבת persistence עם מתודות ספציפיות)?", o: ["אין הפרדה בין לוגיקה לנתונים", "כל צורך חדש של הלוגיקה דורש מתודה חדשה בשכבת הנתונים", "היא לא Singleton", "היא לא עובדת עם sqlite"], a: 1, why: "המתודות מחזירות רק מה שהלוגיקה צריכה כרגע. DTO ו-DAO נותנים ממשק כללי." },
  ],
};
