# 🏆 SmaRt Business

منصة ويب احترافية لتسجيل وإدارة بيانات المرشدين السياحيين، الشركات السياحية، والمواقع السياحية.

تصميم فاخر (Premium) بالألوان: ذهبي `#D4AF37` / أسود `#111111` / أبيض `#FFFFFF`، مع دعم كامل للغتين العربية (RTL) والإنجليزية، ووضع ليلي، وهو تطبيق PWA.

---

## 📁 هيكل المشروع

```
smart-business/
├── backend/                 # Node.js + Express + PostgreSQL (REST API)
│   ├── migrations/001_init.sql
│   ├── src/
│   │   ├── config/          # اتصال قاعدة البيانات + البريد الإلكتروني
│   │   ├── middleware/      # Auth (JWT) / Upload / Validation / Rate Limit
│   │   ├── controllers/     # منطق التسجيل + لوحة التحكم + المصادقة
│   │   ├── routes/          # مسارات API
│   │   ├── utils/           # سكربتات Migration و Seed
│   │   └── server.js
│   ├── uploads/              # الملفات المرفوعة (يُنشأ تلقائياً)
│   └── .env.example
└── frontend/                 # React + Vite + Tailwind CSS
    ├── src/
    │   ├── pages/             # Home / Register / AdminLogin / AdminDashboard / RegistrationDetail
    │   ├── components/
    │   ├── context/           # Auth + Language/Theme
    │   ├── locales/           # ar.json / en.json
    │   └── api/client.js
    └── .env.example
```

---

## ⚙️ المتطلبات الأساسية

- Node.js 18 أو أحدث
- PostgreSQL 14 أو أحدث
- حساب SMTP (Gmail App Password مثلاً) لإرسال الإشعارات بالبريد (اختياري لكن موصى به)

---

## 1️⃣ تشغيل الـ Backend

```bash
cd backend
npm install

# انسخ ملف البيئة وعدّل القيم (بيانات قاعدة البيانات، JWT secret، SMTP...)
cp .env.example .env
```

### إنشاء قاعدة البيانات
```bash
# عبر psql أو أي أداة PostgreSQL
createdb smart_business
```

### تنفيذ الـ Migration (إنشاء الجداول)
```bash
npm run migrate
```

### إنشاء أول حساب مشرف (Super Admin)
تأكد من تعيين `SEED_ADMIN_EMAIL` و `SEED_ADMIN_PASSWORD` في ملف `.env` ثم نفّذ:
```bash
npm run seed:admin
```

### تشغيل الخادم
```bash
npm run dev     # وضع التطوير (مع nodemon)
# أو
npm start       # وضع الإنتاج
```

سيعمل الـ API على: `http://localhost:5000/api`
تحقق من الصحة عبر: `GET http://localhost:5000/api/health`

---

## 2️⃣ تشغيل الـ Frontend

```bash
cd frontend
npm install

cp .env.example .env
# تأكد أن VITE_API_URL يشير لعنوان الـ backend الصحيح

npm run dev
```

سيعمل الموقع على: `http://localhost:5173`

### بناء نسخة الإنتاج
```bash
npm run build      # ينتج مجلد dist/ جاهز للنشر
npm run preview    # لمعاينة نسخة الإنتاج محلياً
```

---

## 🔑 تسجيل الدخول للوحة التحكم

افتح `http://localhost:5173/admin/login` واستخدم البريد وكلمة المرور التي عيّنتها في `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

⚠️ **مهم:** غيّر بيانات الدخول الافتراضية فور أول تسجيل دخول في بيئة الإنتاج، ولا تترك القيم الافتراضية في `.env`.

---

## 🚀 النشر (Deployment)

### الواجهة الأمامية (Frontend) → Vercel
1. ادفع المشروع إلى GitHub.
2. اربط مستودع `frontend/` بـ Vercel.
3. أضف متغير البيئة `VITE_API_URL` بعنوان الـ backend المنشور.
4. أمر البناء: `npm run build` — مجلد الإخراج: `dist`.

### الواجهة الخلفية (Backend) → Render / Railway
1. أنشئ خدمة Web Service جديدة من مستودع `backend/`.
2. أضف قاعدة بيانات PostgreSQL مُدارة (Render/Railway توفرها مباشرة) واستخدم رابط الاتصال في `DATABASE_URL`.
3. أضف جميع متغيرات البيئة من `.env.example`.
4. أمر البدء: `npm start` (تأكد من تنفيذ `npm run migrate` و `npm run seed:admin` مرة واحدة بعد أول نشر).

### أو على VPS (Ubuntu)
- ثبّت Node.js وPostgreSQL وNginx.
- استخدم `pm2` لتشغيل الـ backend كخدمة دائمة: `pm2 start src/server.js --name smart-business-api`.
- اجعل Nginx كـ reverse proxy للـ API، واستضف ملفات `frontend/dist` كملفات ثابتة أو عبر Nginx أيضاً.
- فعّل HTTPS عبر Let's Encrypt (Certbot).

---

## 🔐 ملاحظات أمنية مهمة قبل الإنتاج

- غيّر `JWT_SECRET` إلى قيمة عشوائية طويلة وقوية.
- فعّل HTTPS دائماً في الإنتاج.
- اعتبر تخزين الملفات الحساسة (جواز السفر، الرخص) في تخزين خاص (S3 خاص مثلاً) بدل `/uploads` العام، أو أضف توثيق (auth) أمام مسار `/uploads` في `server.js` إن كانت تحتوي مستندات حساسة.
- فعّل نسخاً احتياطياً دورياً لقاعدة البيانات.
- راجع وفعّل سياسة كلمات مرور قوية لحسابات المشرفين.

---

## ✅ الميزات المُنفّذة

- صفحة رئيسية فاخرة ثنائية اللغة (AR/EN) مع وضع ليلي و RTL كامل.
- نموذج تسجيل متعدد الخطوات (4 أقسام) يغطي كل الحقول المطلوبة + رفع الملفات (صور، فيديو، مستندات) مع تحقق من النوع والحجم.
- إرسال بريد تأكيد للعميل + إشعار بريد للمدير + إشعار داخل لوحة التحكم عند كل طلب جديد.
- لوحة تحكم محمية بـ JWT: إحصائيات، جدول طلبات مع بحث/فلترة/صفحات، عرض/تعديل/حذف طلب، تصدير Excel، تصدير وطباعة PDF لكل طلب.
- صلاحيات Super Admin / Admin في قاعدة البيانات (جاهزة للتوسعة في الواجهة).
- أمان: JWT، تشفير كلمات المرور (bcrypt)، Rate Limiting، Helmet، CORS، Validation شامل للحقول.
- قاعدة بيانات PostgreSQL مهيكلة بعلاقات كاملة (registrations / registration_files / admins / notifications).
- REST API كامل وقابل للتوسعة بسهولة لإضافة حقول جديدة مستقبلاً.
- PWA (manifest.json) وتصميم متجاوب بالكامل.

## 🧩 نقاط يمكن إضافتها لاحقاً (حسب الحاجة)
- صفحة إدارة المشرفين (إضافة/تعطيل Admins) من الواجهة (الـ API والصلاحيات جاهزة في قاعدة البيانات).
- صفحة عرض عام (Public Listing) لملفات المرشدين/الشركات المعتمدة.
- نظام دفع أو اشتراكات إن لزم.
- اختبارات آلية (Jest/Vitest) وCI/CD.
