# ازاي ترفع التجارب دي على GitHub

عندك طريقتين. الأسهل هي **الطريقة الأولى (من المتصفح)** — مش محتاجة أي
برامج ولا أوامر.

## الطريقة 1 — من المتصفح (الأسهل، 5 دقايق)

1. ادخل على https://github.com/new
   (لازم تكون مسجل دخول بحسابك `elmon1`).
2. في **Repository name** اكتب: `fcai-physics-1-lab`
3. في **Description** اكتب: `تجارب معمل فيزياء 1 — FCAI: 4 ميكانيكا + 4 حرارة`
4. اختار **Public**، وعلّم على **Add a README file**.
5. دوس **Create repository**.
6. جوه الريبو الجديد، دوس **Add file ← Upload files**.
7. اسحب كل الملفات والفولدرات اللي في فولدر `fcai-physics-1-lab` ده
   (`README.md` و `experiments/` و `diagrams/` و `simulators.md`)
   وحطها في صفحة الرفع، وبعدين دوس **Commit changes**.

خلاص، الريبو بقى على اللينك ده:

```
https://github.com/elmon1/fcai-physics-1-lab
```

### لو عايز تضيفها جوه ريبو `fcai-hub` اللي عندك أصلاً

بدل ما تعمل ريبو جديد، ادخل على
`https://github.com/elmon1/fcai-hub` ← **Add file ← Upload files**،
وارفع نفس الملفات بس جوه فولدر جديد اسمه `physics-1-lab/`
(جيت هب بيسمح تكتب اسم الفولدر في خانة اسم الملف وانت بترفع).

## الطريقة 2 — من التيرمينال بـ git

```bash
# 1. ادخل فولدر المشروع
cd fcai-physics-1-lab

# 2. جهز git
git init
git add .
git commit -m "Add Physics 1 lab experiments: 4 mechanics + 4 heat"

# 3. اربطه بالريبو اللي عملته على جيتهب
git branch -M main
git remote add origin https://github.com/elmon1/fcai-physics-1-lab.git

# 4. ارفع
git push -u origin main
```

هيطلب منك تسجيل الدخول أول مرة (username + Personal Access Token
كباسورد، مش باسورد الحساب نفسه).

## تشغيله كصفحة (GitHub Pages) — اختياري

لو عايز الدفعة تفتح التجارب كصفحة ويب بدل ملفات:

1. من صفحة الريبو: **Settings ← Pages**.
2. في **Build and deployment → Source** اختار **Deploy from a branch**.
3. اختار branch `main` وفولدر `/ (root)`، ودوس **Save**.
4. الصفحة هتبقى على: `https://elmon1.github.io/fcai-physics-1-lab/`
