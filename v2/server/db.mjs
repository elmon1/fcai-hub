import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

export function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
export function verifyPassword(password, stored) {
  if (!stored) return false;
  const [salt, hex] = stored.split(':');
  const wanted = Buffer.from(hex, 'hex');
  const actual = scryptSync(password, salt, 64);
  return wanted.length === actual.length && timingSafeEqual(wanted, actual);
}
export const tokenHash = token => createHash('sha256').update(token).digest('hex');
export function openDb(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'student' CHECK(role IN ('student','admin')), created TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS activity(uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, file_id TEXT NOT NULL, saved INTEGER DEFAULT 0, completed INTEGER DEFAULT 0, opened TEXT, PRIMARY KEY(uid,file_id));
    CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, subject TEXT DEFAULT '', due TEXT DEFAULT '', done INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS flashcards(id INTEGER PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, front TEXT NOT NULL, back TEXT NOT NULL, subject TEXT DEFAULT '', learned INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS grades(uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject TEXT NOT NULL, grade TEXT NOT NULL, PRIMARY KEY(uid,subject));
    CREATE TABLE IF NOT EXISTS announcements(id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS questions(id INTEGER PRIMARY KEY, subject TEXT NOT NULL, question TEXT NOT NULL, options TEXT NOT NULL, correct INTEGER NOT NULL, explanation TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS video_marks(uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, video_id TEXT NOT NULL, PRIMARY KEY(uid,video_id));
    CREATE TABLE IF NOT EXISTS lab_books(uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, slug TEXT NOT NULL, readings TEXT NOT NULL DEFAULT '[]', notes TEXT NOT NULL DEFAULT '', complete INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(uid,slug));
    CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY,uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,subject TEXT NOT NULL DEFAULT '',title TEXT NOT NULL,body TEXT NOT NULL,updated TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS daily_challenges(uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL, question_id TEXT NOT NULL, choice INTEGER NOT NULL, points INTEGER NOT NULL, PRIMARY KEY(uid,day));
    CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  const cardColumns=new Set(db.prepare('PRAGMA table_info(flashcards)').all().map(c=>c.name));
  for(const [name,definition] of [['review_due','INTEGER NOT NULL DEFAULT 0'],['review_interval','INTEGER NOT NULL DEFAULT 0'],['review_count','INTEGER NOT NULL DEFAULT 0']]){
    if(!cardColumns.has(name))db.exec('ALTER TABLE flashcards ADD COLUMN '+name+' '+definition);
  }
  return db;
}
export function seedQuestions(db, ids) {
  if (db.prepare('SELECT count(*) n FROM questions').get().n) return;
  const examples = [
    [ids[0], 'ما قيمة مشتقة x² بالنسبة إلى x؟', ['x','2x','x³','2'], 1, 'باستخدام قاعدة القوة: d(xⁿ)/dx = n xⁿ⁻¹.'],
    [ids[0], 'ما قيمة 2³ × 2²؟', ['2⁶','2⁵','4⁵','2'],1,'عند ضرب قوتين لهما نفس الأساس نجمع الأسس.'],
    [ids[1], 'ما وحدة القوة في النظام الدولي؟', ['Joule','Watt','Newton','Pascal'],2,'النيوتن يساوي kg·m/s².'],
    [ids[1], 'إذا زادت كتلة الجسم وبقيت القوة ثابتة، ماذا يحدث للعجلة؟', ['تزداد','تقل','لا تتغير','تصبح صفرًا دائمًا'],1,'من قانون نيوتن الثاني: a = F/m.'],
    [ids[2], 'ما العلاقة الصحيحة في قانون أوم؟', ['V = I R','V = I/R','R = V I','I = V R'],0,'فرق الجهد يساوي حاصل ضرب التيار في المقاومة.'],
    [ids[2], 'أي عنصر يخزن طاقة في مجال كهربائي؟', ['المقاومة','المكثف','المصهر','المفتاح'],1,'المكثف يخزن الشحنة والطاقة في المجال الكهربائي.'],
    [ids[3], 'ما وظيفة RAM الأساسية؟', ['تخزين دائم','تخزين مؤقت للبيانات أثناء التشغيل','طباعة المستندات','اتصال بالشبكة فقط'],1,'ذاكرة RAM متطايرة وتخزن البيانات والبرامج قيد الاستخدام.'],
    [ids[3], 'كم بتًا في البايت؟', ['2','4','8','16'],2,'البايت الواحد يتكون عادة من 8 بتات.'],
    [ids[4], 'أي سلوك يساعد على الاستماع الفعال؟', ['مقاطعة المتحدث','إعادة صياغة ما فهمته','تجاهل الأسئلة','تغيير الموضوع'],1,'إعادة الصياغة تساعد على التأكد من الفهم.'],
    [ids[5], 'Choose the correct sentence.', ['She go to class.','She goes to class.','She going class.','She gone to class.'],1,'In the present simple, add -s to the verb with she/he/it.'],
    [ids[6], 'ما الخاصية المهمة للفرضية العلمية؟', ['لا يمكن اختبارها','يمكن اختبارها بالأدلة','تتغير حسب الرأي','لا تحتاج بيانات'],1,'الفرضية العلمية قابلة للاختبار والتحقق.'],
  ];
  const insert = db.prepare('INSERT INTO questions(subject,question,options,correct,explanation) VALUES(?,?,?,?,?)');
  for (const [subject, question, options, correct, explanation] of examples) insert.run(subject,question,JSON.stringify(options),correct,explanation);
}
