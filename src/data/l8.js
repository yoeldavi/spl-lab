export default {
  n: 8,
  title: "תקשורת: TCP/UDP, תבנית שרת, Reactor ושרת פקודות",
  sub: "שכבות הרשת, Sockets, ההבדל בין TCP ל-UDP, ובניית שרת גנרי: פרוטוקול, קידוד, ומודלים של מקביליות עד ה-Reactor וה-ActorThreadPool.",
  lecDesc: "מהשכבות של הרשת ועד שרת אמיתי: איך מפרידים את ״השפה״ של השרת מהאופן שבו הוא מטפל בהרבה לקוחות, ולמה ה-Reactor מנצח.",
  file: "lecture-8-2024.pdf",
  pdf: "assets/pdf/lectures/lecture-8.pdf",
  pages: "105–143",
  readings: ["Communication - Introduction and Sockets", "The Reactor Design Pattern", "The Command Invocation Protocol"],
  labIntro: "שאלה 3 בכל מבחן היא על הריאקטור: ״סטודנט הציע לייעל, מצאו את הבעיות ותקנו״. כדי לפתור צריך להבין בדיוק איזה ת׳רד מריץ כל מתודה (ת׳רד הסלקטור, ת׳רד עבודה) ואילו מבני נתונים משותפים. הנספח של המבחן כולל את כל קוד הריאקטור, ולכן במבחן לא צריך לזכור אותו בעל פה, אלא להבין אותו.",
  topics: [
    {
      t: "למה תהליכים צריכים לדבר",
      lead: "עד עכשיו כל הת׳רדים חלקו Heap אחד. אבל הרבה מערכות בנויות מכמה תהליכים, לפעמים על מחשבים שונים, ואין להם זיכרון משותף. הם חייבים לשלוח הודעות.",
      blocks: [
        { t: "list", items: ["**תהליכים על אותו מחשב**: מערכת שעות שבה מנוע השיבוץ כתוב ב-Prolog והממשק ב-Java. מעבד תמלילים ב-C++ שבודק איות בעזרת תהליך נפרד.", "**Client-Server**: דפדפן ושרת אינטרנט, לקוח ששואל שרת מחירים.", "**Peer-to-peer**: כל צד הוא גם לקוח וגם שרת.", "**ענן**: קלאסטר שמעבד ביחד ביג-דאטה."] },
        { t: "p", x: "ההרצאה מתמקדת ב-**Client-Server**, הנפוצה ביותר, ומגיעה בסוף לתבנית כללית של שרת יעיל." },
      ],
    },
    {
      t: "שכבות הרשת",
      lead: "שליחת מכתב: אתם כותבים ומכניסים למעטפה, הדואר המקומי אוסף, מעביר בין סניפים, ומחלק. אף שכבה לא מכירה את העבודה של האחרות. הרשת בנויה בדיוק כך.",
      analogy: "אתם (Application) כותבים מכתב. סניף הדואר (Transport) דואג שיגיע לתיבה הנכונה ומשחזר מכתב שאבד. הדואר הארצי (Network) בוחר מסלול בין ערים. המשאית (DataLink) מעבירה מסניף לסניף סמוך.",
      blocks: [
        { t: "table", head: ["שכבה", "תפקיד", "מימוש"], rows: [["**Application**", "האפליקציות שלנו. מדברות עם תהליכים אחרים דרך הממשק של שכבת הטרנספורט (קריאה/כתיבה)", "HTTP, הפרוטוקולים שנכתוב"], ["**Transport**", "ההפשטה של קשר ישיר בין תהליכים: מעבירה מידע מהראוטר לתהליך הנכון ולהפך, ושירותים נלווים", "TCP, UDP"], ["**Network**", "העברת יחידות מידע בין צמתים רחוקים (ניתוב), וכתובות", "IP"], ["**DataLink**", "העברת ביטים לצומת הסמוכה, זיהוי ותיקון שגיאות", "Ethernet, WiFi"]] },
        { t: "p", x: "אנחנו כותבים בשכבת ה-Application, ומשתמשים בשירות של שכבת ה-Transport." },
      ],
    },
    {
      t: "Host, IP, Socket ו-Port",
      lead: "IP אומר לאיזה מחשב. Port אומר לאיזה תהליך (ולאיזו שיחה) במחשב. Socket הוא ״הפתח״ של התהליך לעולם. שיחה אחת מזוהה באופן ייחודי לפי ארבעה פרטים.",
      analogy: "IP הוא כתובת הבניין, Port הוא מספר הדירה (או השלוחה בטלפון), ו-Socket הוא תיבת הדואר שלכם.",
      terms: [["Host", "מחשב ברשת"], ["IP address", "32 ביט: 132.23.45.107"], ["DNS", "מתרגם שם ל-IP"], ["Packet", "יחידת המידע הבסיסית"]],
      blocks: [
        { t: "def", h: "Socket", x: "הממשק ששכבת הטרנספורט נותנת לתהליך שרוצה לתקשר. כולל פעולות שליחה/כתיבה וקבלה/קריאה. מאחורי הקלעים מערכת ההפעלה מחזיקה לכל socket שני buffers: בתים שממתינים למשלוח, ובתים שהגיעו מהרשת." },
        { t: "def", h: "Port", x: "מספר שמבדיל בין ה-sockets של אותו תהליך, כדי שיוכל לנהל כמה שיחות במקביל." },
        { t: "code", title: "a connection is uniquely identified by", lang: "txt", src: String.raw`<source host address, source port, target host address, target port>` },
        { t: "check", q: "שרת מאזין על פורט 7000, ושני לקוחות מאותו מחשב מתחברים אליו. איך השרת מבדיל ביניהם?", a: "לכל לקוח יש פורט מקור אחר (מערכת ההפעלה בוחרת אוטומטית). הרביעייה שונה, ולכן אלו שתי שיחות נפרדות." },
      ],
    },
    {
      t: "TCP מול UDP",
      lead: "TCP כמו שיחת טלפון: מתחברים, מדברים בזרם רציף, הכול מגיע ובסדר. UDP כמו לשלוח מכתבים: כל אחד לבד, עם כתובת, ואולי לא יגיע או יגיע בסדר אחר.",
      blocks: [
        { t: "table", head: ["", "TCP", "UDP"], rows: [["סוג", "**session-oriented**: אתחול קשר, הצד השני חייב להיות זמין", "**datagram-oriented**: אין קשר, כל הודעה לבד"], ["מה עובר", "**זרם בתים** בשני הכיוונים. אין גבולות הודעה! הצדדים צריכים להחליט איפה הודעה נגמרת", "**הודעה** שלמה. המקבל מקבל אותה כיחידה"], ["כתובת", "פעם אחת, באתחול", "בכל הודעה"], ["טופולוגיה", "unicast בלבד", "unicast ו-multicast"], ["אמינות", "הכול מגיע, בסדר, בלי שגיאות. וגם בקרת קצב (flow control)", "אולי לא יגיע, אולי בסדר הפוך. מה שמגיע ללא שגיאות"], ["מתי", "רוב המקרים", "הזרמת וידאו, ״אני עדיין חי״ לקבוצה"]] },
        { t: "trap", w: "ב-TCP כל `write` מגיע לצד השני כהודעה נפרדת.", r: "TCP הוא זרם בתים. שתי כתיבות עלולות להגיע כקריאה אחת, ואחת עלולה להתפצל לשתיים. בגלל זה צריך **Framing**: סימן סוף (`\\n`) או אורך מראש." },
      ],
    },
    {
      t: "שרת הדפסה: גרסת UDP וגרסת TCP",
      lead: "לקוח שולח מחרוזת, שרת מדפיס אותה. בשתי הגרסאות רואים את כל ההחלטות שעוד נחלץ לתבנית: איך מקודדים, איפה הודעה נגמרת, מה עושים איתה, ומתי השיחה מסתיימת.",
      blocks: [
        { t: "code", title: "TCP print server", lang: "java", src: String.raw`class TCPPrintServer {
    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(args[0]);
        ServerSocket serverSocket = new ServerSocket(port);
        while (!Thread.currentThread().isInterrupted()) {
            Socket socket = serverSocket.accept();
            List<Byte> receivedBytes = new LinkedList<>();
            while (true) {
                int b = socket.getInputStream().read();
                if (b == '\n') break;
                receivedBytes.add((byte) b);
            }
            String msg = new String(/* bytes */);
            System.out.println(msg);
            socket.close();
        }
    }
}`, notes: { 4: "`ServerSocket` הוא ״המרכזייה״: מאזין לבקשות התחברות על הפורט. הוא לא מעביר נתונים בעצמו.", 6: "`accept` חוסם (Blocked) עד שלקוח מתחבר, ומחזיר `Socket` חדש לשיחה עם הלקוח הזה.", 9: "קריאה של בית אחד. חוסמת עד שמגיע בית.", 10: "**Framing**: ״סוף שורה״ מסמן סוף הודעה. זו החלטה שלנו, לא של TCP.", 15: "סוגרים אחרי הודעה אחת, ורק אז מקבלים את הלקוח הבא." } },
        { t: "code", title: "UDP client (core)", lang: "java", src: String.raw`DatagramSocket socket = new DatagramSocket();
String msg = "Hello World";
DatagramPacket packet = new DatagramPacket(msg.getBytes(), msg.getBytes().length,
                                           InetAddress.getByName(serverIP), serverPort);
socket.send(packet);
socket.close();`, notes: { 1: "״תיבת הדואר״. אין חיבור.", 3: "״המעטפה״: התוכן, האורך והכתובת. בכל הודעה מחדש.", 5: "״זורקים לתיבה״. אין שום אישור שהגיע." } },
        { t: "h", x: "מה ״קשיח״ בקוד הזה" },
        { t: "list", items: ["קידוד המחרוזת לבתים (`getBytes` של Java).", "סימון גבולות ההודעה (תו סוף שורה).", "התגובה להודעה (הדפסה).", "מתי שיחה נגמרת (אחרי הודעה אחת).", "איך מטפלים בכמה לקוחות (ת׳רד אחד, לקוח אחרי לקוח)."] },
        { t: "p", x: "המטרה: **תבנית כללית של שרת** שמקבלת את כל ההחלטות האלה כפרמטרים. הן מתחלקות לשני רכיבים: **הפרוטוקול** (מה ״שפת״ השרת) ו**מודל המקביליות** (איך מטפלים בכמה לקוחות)." },
      ],
    },
    {
      t: "הפרוטוקול: Encoding, Framing, Syntax, Semantics, Synchronization",
      lead: "שפה אנושית בנויה מצלילים שהופכים למילים, מילים למשפט, משפט שיש לו משמעות, ושיחה עם כללים. פרוטוקול בנוי באותן שכבות. בקוד מפרידים את זה לשני ממשקים.",
      terms: [["Encoding", "אובייקט ⇄ בתים"], ["Framing", "איפה הודעה מתחילה ונגמרת"], ["Syntax", "מבנה ההודעה"], ["Semantics", "מה עושים בעקבותיה"], ["Synchronization", "אילוצי סדר בין הודעות"]],
      blocks: [
        { t: "table", head: ["", "שרת ההדפסה", "שרת מחירים"], rows: [["Encoding", "`getBytes` של Java", "UTF-8"], ["Framing", "`\\n` כמפריד", "2 הבתים הראשונים = אורך"], ["Syntax", "מחרוזת להדפסה", "`QUERY product` / `BUY product store`"], ["Semantics", "להדפיס", "להחזיר מחירים / לקנות"], ["Synchronization", "אין", "אי אפשר לקנות לפני ששאלו מחיר"]] },
        { t: "widget", name: "framing" },
        { t: "code", title: "the two interfaces", lang: "java", src: String.raw`public interface MessageEncoderDecoder<T> {     // encoding + framing
    byte[] encode(T message);
    T decodeNextByte(byte nextByte);
}
public interface MessagingProtocol<T> {         // syntax, semantics, synchronization
    T process(T msg);
    boolean shouldTerminate();
}`, notes: { 3: "מקבלת **בית אחד** בכל פעם, ומחזירה `null` כל עוד ההודעה לא הושלמה. כשהיא מזהה סוף הודעה, היא מחזירה את ההודעה המפוענחת. זה מאפשר לקרוא מה-socket בכל קצב.", 6: "מקבל הודעה ומחזיר תשובה (או null אם אין מה לענות).", 7: "האם השיחה עם הלקוח הזה הסתיימה?" } },
        { t: "code", title: "implementations for the print server", lang: "java", src: String.raw`public class LineMessageEncoderDecoder implements MessageEncoderDecoder<String> {
    private List<Byte> bytes = new LinkedList<>();
    public byte[] encode(String message) { return (message + "\n").getBytes("UTF-8"); }
    public String decodeNextByte(byte nextByte) {
        if (nextByte == '\n') {
            String result = new String(/* bytes */, "UTF-8");
            bytes.clear();
            return result;
        }
        bytes.add(nextByte);
        return null;
    }
}
public class PrintingProtocol implements MessagingProtocol<String> {
    private boolean shouldTerminate = false;
    public String process(String msg) {
        if (msg.equals("bye!")) shouldTerminate = true;
        else System.out.println(msg);
        return null;
    }
    public boolean shouldTerminate() { return shouldTerminate; }
}`, notes: { 2: "**מצב פנימי**: הבתים שהגיעו עד עכשיו. לכן לכל לקוח צריך מופע **משלו** של המקודד. אם שני לקוחות יחלקו אחד, הבתים שלהם יתערבבו.", 7: "בשקף שוכחים לנקות את הרשימה. בלי זה, ההודעה הבאה תכלול גם את הקודמת.", 15: "גם לפרוטוקול יש מצב (האם לסיים), ולכן גם הוא מופע לכל לקוח." } },
      ],
    },
    {
      t: "ConnectionHandler ו-BaseServer",
      lead: "ConnectionHandler מנהל שיחה עם לקוח אחד: קורא בית, מעביר למקודד, ואם יצאה הודעה, מעביר לפרוטוקול ושולח את התשובה. BaseServer מקבל לקוחות, יוצר לכל אחד Handler עם מקודד ופרוטוקול חדשים, ומפעיל אותו.",
      blocks: [
        { t: "code", title: "ConnectionHandler.run", lang: "java", src: String.raw`public void run() {
    int b;
    while (!protocol.shouldTerminate() && (b = sock.getInputStream().read()) >= 0) {
        T msg = encdec.decodeNextByte((byte) b);
        if (msg != null) {
            T ans = protocol.process(msg);
            if (ans != null)
                sock.getOutputStream().write(encdec.encode(ans));
        }
    }
}`, notes: { 3: "`read()` מחזיר -1 כשהלקוח סגר את החיבור.", 4: "Framing: רוב הזמן חוזר null.", 6: "יש הודעה שלמה. הפרוטוקול מחליט מה לעשות." } },
        { t: "code", title: "BaseServer", lang: "java", src: String.raw`abstract class BaseServer<T> {
    private final int port;
    private final Supplier<MessagingProtocol<T>> protocolFactory;
    private final Supplier<MessageEncoderDecoder<T>> encdecFactory;
    protected abstract void execute(ConnectionHandler<T> handler);
    public void serve() {
        ServerSocket serverSock = new ServerSocket(port);
        while (!Thread.currentThread().isInterrupted()) {
            Socket clientSock = serverSock.accept();
            ConnectionHandler<T> handler = new ConnectionHandler<>(
                clientSock, encdecFactory.get(), protocolFactory.get());
            execute(handler);
        }
    }
}
// usage:
new SingleThreadServer<>(port, () -> new PrintingProtocol(), () -> new LineMessageEncoderDecoder()).serve();`, notes: { 3: "לא מקבלים פרוטוקול, אלא **מפעל** לפרוטוקולים (`Supplier`). כל לקוח מקבל מופע חדש, עם מצב משלו.", 5: "**מודל המקביליות** הוא מתודה אבסטרקטית. כל תת־מחלקה מחליטה איך להריץ את ה-handler.", 11: "`.get()` על ה-Supplier יוצר מופע חדש. זה ה-Factory של הרצאה 3, בצורת למבדה." } },
        { t: "exam", x: "מבחן 2024 מועד ג, סעיף א: ״עדכנו את התבנית כך שהשרת מקבל הודעה מטיפוס אחד ומחזיר מטיפוס אחר״. הפתרון: `MessageEncoderDecoder<T,R>` (decode מחזיר T, encode מקבל R), `MessagingProtocol<T,R>` עם `R process(T msg)`, ובהתאם `ConnectionHandler<T,R>`." },
      ],
    },
    {
      t: "מודלי מקביליות: Single, Thread per Client, Thread Pool",
      lead: "אותו ConnectionHandler, שלוש דרכים להריץ אותו. כל אחת היא מימוש אחר של שורה אחת: `execute(handler)`.",
      blocks: [
        { t: "code", title: "three implementations of execute", lang: "java", src: String.raw`// A. Single thread
protected void execute(ConnectionHandler<T> h) { h.run(); }
// B. Thread per client
protected void execute(ConnectionHandler<T> h) { new Thread(h).start(); }
// C. Fixed thread pool
pool = Executors.newFixedThreadPool(numThreads);
protected void execute(ConnectionHandler<T> h) { pool.execute(h); }`, notes: { 2: "הת׳רד הראשי עצמו משרת את הלקוח עד הסוף, ורק אז חוזר ל-accept.", 4: "ת׳רד חדש לכל לקוח. הת׳רד הראשי חוזר מיד ל-accept.", 7: "`ExecutorService` מוכן מה-JDK: מספר קבוע של ת׳רדים ותור משימות." } },
        { t: "widget", name: "serverModels" },
        { t: "table", head: ["מודל", "יתרון", "חיסרון"], rows: [["Single Thread", "פשוט, לא צורך משאבים", "זמינות: לקוח אחד בכל רגע. מתאים רק לפרוטוקול פשוט מאוד, כמו TimeServer"], ["Thread per Client", "זמינות ״מוחלטת״", "אין שימוש חוזר בת׳רדים, ו**סקלביליות**: עם הרבה לקוחות השרת קורס"], ["Thread Pool", "זמינות מבוקרת ושימוש חוזר", "**ניצולת**: ת׳רד שממתין ל-I/O לא עושה כלום, גם כשיש לקוחות בתור. **הוגנות**: מעטים מקבלים שירות מלא, והשאר כלום"]] },
        { t: "exam", x: "מבחן יולי 2024: ״הסבירו חולשה אחת של Thread Pool שאין ב-Thread per Client, ולהפך, ואיך ה-Reactor מתמודד עם שתיהן״. Pool: לקוח ממתין גם כשיש לקוחות שלא מקבלים שירות (הוגנות וניצולת). Per client: לא סקלבילי. Reactor: ת׳רד עבודה מטפל ב**הודעה** ולא בשיחה, וה-I/O לא חוסם." },
      ],
    },
    {
      t: "ה-Reactor",
      lead: "הרעיון: להפריד I/O מעבודה. ת׳רד אחד (ת׳רד הסלקטור) מנהל את כל התקשורת, בלי לחסום אף פעם. כשמגיעים בתים מלקוח, הוא יוצר משימה ושולח אותה למאגר ת׳רדי עבודה, שמעבדים **הודעה**, לא שיחה שלמה.",
      analogy: "מלצר אחד שמסתובב בין כל השולחנות ורק לוקח ומגיש (I/O), וכמה טבחים במטבח שרק מבשלים. אף טבח לא עומד ליד שולחן ומחכה שהסועד יחליט.",
      terms: [["Selector", "מעיר את הת׳רד כשיש אירוע באחד הערוצים"], ["Non-blocking I/O", "read/write/accept חוזרים מיד"], ["OP_ACCEPT / OP_READ / OP_WRITE", "סוגי האירועים"]],
      blocks: [
        { t: "p", x: "ת׳רד התקשורת צריך לקבל לקוחות, לקרוא מהם ולכתוב להם. אם כל פעולה חוסמת, הוא ייתקע על לקוח אחד. לכן: **non-blocking I/O** (קוראים מה שיש, כותבים מה שאפשר, מקבלים מי שמתחבר עכשיו), ו-**Selector** שמודיע מתי יש מה לעשות, כדי לא לרוץ בלולאה על כל הלקוחות." },
        { t: "code", title: "Reactor.serve (core loop)", lang: "java", src: String.raw`selectorThread = Thread.currentThread();
serverSock.configureBlocking(false);
serverSock.register(selector, SelectionKey.OP_ACCEPT);
while (!Thread.currentThread().isInterrupted()) {
    selector.select();
    runSelectionThreadTasks();
    for (SelectionKey key : selector.selectedKeys()) {
        if (!key.isValid()) continue;
        else if (key.isAcceptable()) handleAccept(serverSock, selector);
        else handleReadWrite(key);
    }
    selector.selectedKeys().clear();
}`, notes: { 3: "רושמים את ערוץ השרת לסלקטור, לאירועי התחברות.", 5: "**הנקודה היחידה שבה הת׳רד ישן**: עד שיש אירוע באחד הערוצים, או עד ש-`wakeup()`.", 6: "משימות של עדכון רישום שת׳רדי עבודה ביקשו (בהמשך).", 9: "לקוח חדש: `accept`, מצב non-blocking, יצירת Handler, ורישום הערוץ ל-OP_READ עם ה-Handler כ-attachment." } },
        { t: "code", title: "handleReadWrite + NonBlockingConnectionHandler", lang: "java", src: String.raw`private void handleReadWrite(SelectionKey key) {
    NonBlockingConnectionHandler<T> handler = (NonBlockingConnectionHandler<T>) key.attachment();
    if (key.isReadable()) {
        Runnable task = handler.continueRead();
        if (task != null) pool.submit(handler, task);
    }
    if (key.isWritable()) handler.continueWrite();
}
public Runnable continueRead() {
    ByteBuffer buf = leaseBuffer();
    if (chan.read(buf) != -1) {
        buf.flip();
        return () -> {
            while (buf.hasRemaining()) {
                T msg = encdec.decodeNextByte(buf.get());
                if (msg != null) {
                    T response = protocol.process(msg);
                    if (response != null) {
                        writeQueue.add(ByteBuffer.wrap(encdec.encode(response)));
                        reactor.updateInterestedOps(chan, OP_READ | OP_WRITE);
                    }
                }
            }
        };
    } else { close(); return null; }
}`, notes: { 4: "**בת׳רד הסלקטור**: רק קוראים את הבתים מהערוץ. זה מהיר ולא חוסם.", 5: "העיבוד עצמו (פענוח ופרוטוקול) הולך למאגר ת׳רדי העבודה.", 7: "**בת׳רד הסלקטור**: כותבים מה שאפשר מתור התשובות.", 13: "הלמבדה הזו תרוץ **בת׳רד עבודה**, לא בת׳רד הסלקטור.", 19: "התשובה לא נשלחת מיד. היא נכנסת לתור, ות׳רד הסלקטור ישלח אותה כשהערוץ מוכן לכתיבה.", 20: "מבקשים מהסלקטור להעיר אותנו גם כשאפשר לכתוב ללקוח הזה." } },
        { t: "check", q: "איזה ת׳רד מריץ את `protocol.process`? ואיזה את `chan.read`?", a: "`chan.read` רץ בת׳רד הסלקטור (בתוך continueRead). `protocol.process` רץ בת׳רד עבודה מהמאגר (בתוך הלמבדה שחוזרת מ-continueRead). ההבחנה הזו היא הבסיס לכל שאלות המבחן על הריאקטור." },
      ],
    },
    {
      t: "סנכרון בריאקטור: writeQueue, סדר הודעות ו-ActorThreadPool",
      lead: "ברגע שיש שני סוגי ת׳רדים, יש נקודות חיכוך. ת׳רד עבודה מוסיף לתור התשובות בזמן שת׳רד הסלקטור מוציא ממנו. ושני ת׳רדי עבודה עלולים לעבד שתי הודעות של אותו לקוח בסדר הפוך.",
      blocks: [
        { t: "h", x: "1. ת׳רד סלקטור מול ת׳רד עבודה" },
        { t: "list", items: ["`writeQueue` נגיש לשניהם, ולכן `ConcurrentLinkedQueue`.", "אבל מחלקה מסונכרנת לא מספיקה לרצף פעולות. ב-continueWrite: `if (writeQueue.isEmpty()) updateInterestedOps(READ)`. בין הבדיקה לעדכון, ת׳רד עבודה מוסיף תשובה ומשנה ל-READ|WRITE, ואז הסלקטור דורס ל-READ. התשובה לא תישלח. (בהמשך נראה שהמנגנון של selectorTasks פותר את זה.)"] },
        { t: "h", x: "2. שני ת׳רדי עבודה על אותו לקוח" },
        { t: "p", x: "הלקוח שלח שני buffers, AB ו-CD. הם מגיעים לתור המשימות בסדר, אבל שני ת׳רדים לוקחים אותם, ואין הבטחה מי ירוץ קודם. הבתים מגיעים למקודד המשותף מעורבבים. **ניסיון 1**: `synchronized(handler)` בתוך המשימה. מונע ערבוב, אבל לא מבטיח סדר. **ניסיון 2**: תור משימות לכל לקוח, וכל ת׳רד לוקח את הראשונה תחת נעילה. נכון, אבל ת׳רדים נחסמים על לקוח אחד בזמן שאחרים מחכים." },
        { t: "def", h: "ActorThreadPool (ניסיון 3)", x: "לעולם לא יהיו בתור של ה-Executor שתי משימות של אותו ״שחקן״ (לקוח). כל לקוח מחזיק תור משימות משלו. משימה נשלחת ל-Executor רק אם הלקוח לא ״משחק״ עכשיו, וכשהיא מסתיימת (`complete`), היא שולחת את המשימה הבאה של אותו לקוח." },
        { t: "code", title: "ActorThreadPool", lang: "java", src: String.raw`public void submit(T act, Runnable r) {
    synchronized (act) {
        if (!playingNow.contains(act)) {
            playingNow.add(act);
            execute(r, act);
        } else
            pendingRunnablesOf(act).add(r);
    }
}
private void execute(Runnable r, T act) {
    threads.submit(() -> {
        try { r.run(); } finally { complete(act); }
    });
}
private void complete(T act) {
    synchronized (act) {
        Queue<Runnable> pending = pendingRunnablesOf(act);
        if (pending.isEmpty()) playingNow.remove(act);
        else execute(pending.poll(), act);
    }
}`, notes: { 2: "submit (מת׳רד הסלקטור) ו-complete (מת׳רד עבודה) מסונכרנות על אותו שחקן, כדי שלא ״יפספסו״ זו את זו.", 3: "אף משימה של הלקוח הזה לא רצה: שולחים ישר ל-Executor.", 7: "כבר יש משימה שלו בטיפול: ממתינים בתור הפרטי שלו.", 12: "`finally`: גם אם המשימה זרקה חריגה, חייבים להמשיך לבאה, אחרת הלקוח ״תקוע״ במצב playing לנצח.", 19: "יש עוד משימות? שולחים את הבאה **לסוף** התור של ה-Executor. כך גם לקוחות אחרים מקבלים תור." } },
        { t: "p", x: "בעיה טכנית: הטבלה `acts` מחזיקה רפרנס לכל Handler, גם של לקוחות שהתנתקו, כך שה-GC לא ינקה אותם. הפתרון: `WeakHashMap`, שמסירה רשומה כשאין לה רפרנס אחר. מאחר שהיא לא Thread-Safe, ניגשים אליה עם `ReentrantReadWriteLock`." },
        { t: "h", x: "3. רק ת׳רד הסלקטור משנה את הסלקטור" },
        { t: "p", x: "שינוי רישום בסלקטור מת׳רד אחר עלול **להיחסם** בזמן שהסלקטור ישן ב-`select`. לכן `updateInterestedOps`: אם אני ת׳רד הסלקטור, משנים ישר. אחרת, מוסיפים משימה ל-`selectorTasks` ועושים `selector.wakeup()`. הסלקטור מתעורר ומריץ את המשימות לפני שהוא מטפל באירועים." },
        { t: "exam", x: "מבחן 2024 מועד א: הסטודנט הוסיף `ExecutorService communicationThreads` לקריאה ולכתיבה. ארבע־חמש בעיות: שני ת׳רדים ב-continueRead על אותו לקוח (משימות בסדר הפוך, הודעות מעורבבות), שניים ב-continueWrite (שניהם peek לאותו buffer ושניהם remove, תשובה נמחקת; ByteBuffer לא Thread-Safe), וההתנגשות בין ת׳רד עבודה לת׳רד תקשורת על הרישום. התיקון: `ActorThreadPool` לת׳רדי התקשורת, וסנכרון על `writeQueue`. מועד ב: הסטודנט העביר גם את `handleAccept`, והבעיה היא `register` מת׳רד שאינו ת׳רד הסלקטור. התיקון: להוסיף את הרישום ל-`selectorTasks` ולעשות `wakeup`." },
      ],
    },
    {
      t: "שרת מונחה פקודות (Remote Command Invocation)",
      lead: "במקום להמציא פרוטוקול עם פירוק מחרוזות לכל שרת, הלקוח שולח אובייקט Java שהוא הפקודה עצמה. לשרת יש פעולה אחת: להריץ את הפקודה על הנתונים שלו ולהחזיר את התוצאה.",
      analogy: "במקום לתאר למלצר במילים מה אתם רוצים, אתם מגישים לו כרטיס מתכון מוכן. הטבח רק מבצע אותו על המצרכים שבמטבח.",
      blocks: [
        { t: "code", title: "Command + protocol", lang: "java", src: String.raw`public interface Command<T> extends Serializable {
    Serializable execute(T data);
}
public class RemoteCommandInvocationProtocol<T> implements MessagingProtocol<Serializable> {
    private T data;
    public RemoteCommandInvocationProtocol(T data) { this.data = data; }
    public Serializable process(Serializable msg) { return ((Command<T>) msg).execute(data); }
    public boolean shouldTerminate() { return false; }
}`, notes: { 1: "`Serializable` אומר שאפשר להפוך את האובייקט לבתים ולבנות אותו מחדש (`writeObject` / `readObject`). Java מייצרת את המימוש אוטומטית.", 7: "כל הפרוטוקול: להריץ. בלי parsing. (בגרסה הגנרית ממבחן מועד ג, עם `MessagingProtocol<Command, Serializable>`, אין צורך ב-casting.)" } },
        { t: "code", title: "ObjectEncoderDecoder (framing: 4 length bytes)", lang: "java", src: String.raw`public byte[] encode(Serializable message) {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    for (int i = 0; i < 4; i++) bytes.write(0);          // placeholder for the size
    ObjectOutput out = new ObjectOutputStream(bytes);
    out.writeObject(message);
    out.flush();
    byte[] result = bytes.toByteArray();
    intToBytes(result.length - 4, result);                // write the size
    return result;
}`, notes: { 3: "4 בתים ריקים בהתחלה, כי עוד לא יודעים את האורך.", 8: "עכשיו ממלאים אותם. בצד השני, `decodeNextByte` אוסף קודם 4 בתים, מחשב מהם את האורך, ואז אוסף בדיוק כמה בתים שצריך ובונה את האובייקט." } },
        { t: "code", title: "a news feed server + client", lang: "java", src: String.raw`NewsFeed feed = new NewsFeedImpl();               // one shared object
new Reactor<>(20, 7777,
    () -> new RemoteCommandInvocationProtocol<>(feed),
    () -> new ObjectEncoderDecoder()).serve();

class PublishNewsCommand implements Command<NewsFeed> {
    private String category, news;
    public Serializable execute(NewsFeed feed) { feed.publish(category, news); return "OK"; }
}
// client:
c.send(new PublishNewsCommand("jobs", "System Programmer..."));
c.receive();
c.send(new FetchNewsCommand("jobs"));
System.out.println(c.receive());`, notes: { 1: "אובייקט אחד משותף לכל הלקוחות. כל ת׳רדי העבודה ניגשים אליו, ולכן NewsFeedImpl בנוי על `ConcurrentHashMap` ו-`ConcurrentLinkedQueue`.", 3: "פרוטוקול חדש לכל לקוח (Supplier), אבל כולם מקבלים את **אותו** feed. שימו לב: במבחן ג, אובייקט `DB` כבד, ולכן יוצרים אותו פעם אחת מחוץ ללמבדה." } },
        { t: "note", x: "אם השרת לא מכיר את מחלקת הפקודה, `readObject` זורק `ClassNotFoundException`. כלומר הלקוח יכול לשלוח רק פקודות שהשרת מכיר. זה גם נכון בטיחותית: לא רוצים שלקוח יריץ קוד שרירותי על השרת." },
      ],
    },
  ],
  mcq: [
    { q: "מה ההבדל המרכזי בין TCP ל-UDP מבחינת גבולות הודעה?", o: ["אין הבדל", "TCP מעביר זרם בתים בלי גבולות; UDP מעביר הודעות שלמות", "UDP מעביר זרם; TCP הודעות", "שניהם מסמנים גבולות אוטומטית"], a: 1, why: "בגלל זה ב-TCP צריך Framing (סימן סוף או אורך)." },
    { q: "למה לכל לקוח צריך מופע נפרד של MessageEncoderDecoder?", o: ["בשביל ביצועים", "כי יש לו מצב פנימי (הבתים שהצטברו), ולקוחות שונים היו מערבבים בתים", "כי Java דורשת", "אין צורך"], a: 1, why: "decodeNextByte צובר בתים עד סוף הודעה. משותף = ערבוב." },
    { q: "מה החיסרון של Thread per Client?", o: ["רק לקוח אחד בכל רגע", "סקלביליות: לקוח חדש = ת׳רד חדש, ועם הרבה לקוחות השרת קורס", "לא הוגן", "לא עובד עם TCP"], a: 1, why: "זמינות טובה, אבל אין שימוש חוזר בת׳רדים ואין חסם על מספרם." },
    { q: "מה החיסרון של Thread Pool רגיל בשרת?", o: ["יוצר יותר מדי ת׳רדים", "ת׳רד ״תקוע״ עם לקוח עד סוף השיחה, גם כשהוא ממתין ל-I/O", "לא עובד עם Reactor", "לא תומך ב-UDP"], a: 1, why: "ניצולת והוגנות: ת׳רד חסום על read לא עוזר לאחרים בתור." },
    { q: "בריאקטור, איזה ת׳רד קורא בתים מה-SocketChannel?", o: ["ת׳רד עבודה", "ת׳רד הסלקטור", "ת׳רד חדש לכל לקוח", "ה-main של הלקוח"], a: 1, why: "continueRead רץ בת׳רד הסלקטור. רק עיבוד הבתים עובר לת׳רד עבודה." },
    { q: "מה מבטיח ActorThreadPool?", o: ["שכל לקוח מקבל ת׳רד משלו", "שאין שתי משימות של אותו לקוח בו־זמנית, ושהן רצות לפי הסדר", "שהת׳רדים לא נחסמים לעולם", "שהסלקטור לא ישן"], a: 1, why: "כל לקוח ״משחק״ לכל היותר משימה אחת בכל רגע, והבאה נשלחת רק ב-complete." },
    { q: "ת׳רד עבודה רוצה לשנות את ה-interestOps של ערוץ. מה הוא עושה?", o: ["משנה ישירות", "מוסיף משימה ל-selectorTasks ומבצע selector.wakeup()", "סוגר את הערוץ", "מחכה שהסלקטור יתעורר לבד"], a: 1, why: "שינוי ישיר עלול להיחסם בזמן ש-select פעיל. רק ת׳רד הסלקטור משנה את הסלקטור." },
    { q: "בשרת מונחה פקודות, מה קורה אם הלקוח שולח פקודה שהמחלקה שלה לא קיימת בשרת?", o: ["השרת מוריד אותה מהלקוח", "readObject זורק ClassNotFoundException", "הפקודה מתבצעת כרגיל", "השרת מחזיר null"], a: 1, why: "הקוד הנוכחי מניח שהשרת מכיר את כל מחלקות הפקודות. זה גם בטוח יותר." },
  ],
};
