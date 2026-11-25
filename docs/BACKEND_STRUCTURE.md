# 🏛️ Echo Egypt - Backend Architecture & Structure Documentation
> **دليل توثيق الهيكل البرمجي للباك إند (Backend Architecture)**

---

## 1. Overview & Core Tech Stack (نظرة عامة والتقنيات المستخدمة)
الباك إند مبني وفق معمارية **RESTful Modular Architecture** بالاعتماد على:
- **Runtime Environment:** Node.js (v18+)
- **Framework:** Express.js (v5.x / v4.x)
- **Database:** MongoDB Atlas (Cloud) عبر مكتبة **Mongoose (v9.x)**
- **Authentication:** JWT (JSON Web Tokens) + Google OAuth ID Token Verification
- **File Storage:** Cloudinary Cloud SDK لتخزين وإدارة الصور السحابية
- **AI Engine:** Google Gemini AI API (`gemini-3.5-flash-lite`, `gemini-3.5-flash`)
- **Security:** CORS Whitelisting, Helmet headers, Rate Limiting, Input Sanitization, Role-Based Access Control (RBAC).

---

## 2. Directory Hierarchy (شجرة المجلدات والملفات)

```
backend/
├── .env.example                     # نموذج متغيرات البيئة السرية
├── package.json                     # تبعيات وأوامر تشغيل السيرفر
├── src/
│   ├── server.js                    # نقطة الانطلاق الرئيسية والاتصال بقاعدة البيانات
│   ├── app.js                       # إعدادات Express، الـ Middlewares، وتجميع المسارات (Routes)
│   ├── config/                      # ملفات التهيئة والإعداد
│   │   ├── cors.js                  # سياسات الـ CORS ونطاقات الفرونت إند المسموحة
│   │   └── cloudinary.js            # إعدادات الاتصال بـ Cloudinary
│   ├── models/                      # نماذج وقواعد بيانات MongoDB (Mongoose Schemas)
│   │   ├── user.model.js            # نموذج المستخدمين والأدوار والتحقق
│   │   ├── experience.model.js      # نموذج التجارب التراثية والمحطات والأسعار
│   │   ├── memory.model.js          # نموذج ذكريات وتدوينات المسافرين
│   │   ├── trip.model.js            # نموذج الرحلات والمخططات وجدول الأيام
│   │   ├── report.model.js          # نموذج تقارير البلاغات والدعم الفني
│   │   ├── setting.model.js         # نموذج إعدادات المنصة ووضع الصيانة (Maintenance Mode)
│   │   └── audit-log.model.js       # نموذج سجل التدقيق وتتبع عمليات المشرفين
│   ├── controllers/                 # وحدات المعالجة ومنطق الأعمال (Business Logic)
│   │   ├── auth.controller.js       # تسجيل الدخول، إنشاء الحسابات، التحقق عبر Google
│   │   ├── user.controller.js       # إدارة الحساب، تعديل البروفايل، إدارة المشرفين للمستخدمين
│   │   ├── experience.controller.js # إنشاء وعرض وتعديل التجارب السياحية والمحطات
│   │   ├── memory.controller.js     # إضافة وتعديل ذكريات المسافرين والتفاعل معها
│   │   ├── trip.controller.js       # حفظ وتحديث خطط وجداول الرحلات
│   │   ├── ai.controller.js         # تخطيط الرحلات الذكي، صياغة القصص، وتحليل الصور بـ Gemini
│   │   ├── admin.controller.js      # إحصائيات لوحة التحكم والتحكم المركزي
│   │   ├── report.controller.js     # إدارة ومعالجة الشكاوى والبلاغات
│   │   ├── setting.controller.js    # تحديث وضع الصيانة والإعلانات العامة
│   │   ├── audit.controller.js      # جلب وسرد سجلات الأنشطة الإدارية
│   │   ├── upload.controller.js     # رفع الصور الفردية والمتعددة إلى Cloudinary
│   │   └── weather.controller.js    # جلب درجات الحرارة والطقس للمدن المصرية
│   ├── routes/                      # مسارات الـ API وتوجيه الطلبات
│   │   ├── auth.routes.js           # /api/auth
│   │   ├── user.routes.js           # /api/users
│   │   ├── experience.routes.js     # /api/experiences
│   │   ├── memory.routes.js         # /api/memories
│   │   ├── trip.routes.js           # /api/trips
│   │   ├── ai.routes.js             # /api/ai
│   │   ├── admin.routes.js          # /api/admin
│   │   ├── report.routes.js         # /api/reports
│   │   ├── setting.routes.js        # /api/settings
│   │   ├── upload.routes.js         # /api/upload
│   │   └── weather.routes.js        # /api/weather
│   ├── middleware/                  # البرمجيات الوسيطة والحماية
│   │   ├── auth.middleware.js       # حماية المسارات وفحص صحة الـ JWT والأدوار (Roles)
│   │   ├── error.middleware.js      # معالج الأخطاء المركزي (Global Error Handler)
│   │   ├── maintenance.middleware.js# حظر أو تنبيه المستخدمين عند تفعيل وضع الصيانة
│   │   ├── rate-limit.middleware.js # حماية الـ API من هجمات DDoS والطلبات المكثفة
│   │   └── upload.middleware.js     # استقبال ملفات الصور عبر Multer بالذاكرة
│   └── utils/                       # دوال مساعدة ومكتبات داخلية
│       ├── AppError.js              # صنف مخصص لصياغة رسائل الأخطاء المنظمة
│       ├── catchAsync.js            # دالة تغليف async/await لمنع الحاجة لتكرار try/catch
│       ├── audit-helpers.js         # تسجيل وتوثيق أي إجراء إداري تلقائياً في سجل التدقيق
│       ├── dashboard-helpers.js     # حساب معدلات النمو والإحصائيات للوحة التحكم
│       ├── maintenance-helpers.js   # فحص حالة الصيانة وتطبيق استثناءات المشرفين
│       ├── report-helpers.js        # منطق تصنيف وحالات البلاغات
│       ├── user-guards.js           # قواعد الصلاحيات وحماية تعديل المشرفين
│       ├── experience-stops.js      # تنسيق وفحص إحداثيات محطات التجربة السياحية
│       └── egypt-bounds.js          # التحقق من وقوع الإحداثيات الجغرافية داخل حدود مصر
```

---

## 3. Detailed Component Explanations (شرح تفصيلي للمكونات)

### 3.1. `src/server.js`
- يبدأ بقراءة متغيرات البيئة من `.env`.
- يتصل بـ MongoDB Atlas عبر `mongoose.connect()`.
- يقوم بتشغيل سيرفر الـ HTTP على المنفذ المحدد (`PORT=5000`).
- يلتقط أخطاء `unhandledRejection` و `uncaughtException` لتفادي انهيار الخادم دون تسجيل.

### 3.2. `src/app.js`
- يُعد القلب المركزي لتسجيل الـ Middlewares:
  1. `cors(getCorsOptions())`: حماية وتحديد الفرونت إند المسموح له بالتواصل.
  2. `express.json({ limit: "50mb" })`: دعم الـ Payloads الكبيرة والصور المشفرة بـ Base64.
  3. `maintenanceGuard`: فحص فوري لما إذا كانت المنصة مغلقة للصيانة.
  4. تركيب المسارات (Route Mounting): ربط كل راوت بمكتبته (`/api/auth`, `/api/experiences`, `/api/ai`...).
  5. معالجة الصفحات غير الموجودة (404) عبر `AppError`.
  6. معالج الأخطاء الموحد `globalErrorHandler`.

### 3.3. Models & Database Schemas (`src/models/`)
- **`user.model.js`:**
  - الحقول: `name`, `email`, `password` (مشفرة بـ bcrypt), `role` (`voyager`, `admin`, `reports_manager`), `image`, `bio`, `location`, `phone`, `savedExperiences`, `status` (`active`, `deactivated`).
- **`experience.model.js`:**
  - الحقول: `title`, `name`, `category`, `mood`, `city`, `location`, `price`, `duration`, `rating`, `images`, `stops`, `coordinates` (GeoJSON), `isFeatured`, `isActive`.
- **`ai.controller.js`:**
  - يتصل مباشرة بـ Google Gemini API عبر `https://generativelanguage.googleapis.com/v1beta/models/`.
  - يدعم 3 مسارات رئيسية:
    1. `curateTrip`: تخطيط جدول متكامل ذكي مع كشف اللغة الصارم (عربي ↔ إنجليزي).
    2. `craftStory`: تحويل رؤوس أقلام المسافر إلى قصة روائية بصيغة JSON.
    3. `exploreVisual`: تحليل الصور والمعالم واستخراج المعالم المشابهة من الكتالوج.

### 3.4. Security & Middlewares (`src/middleware/`)
- **`auth.middleware.js`:** يقوم بفك تشفير `Bearer Token`، والتأكد من وجود المستخدم، وتوفير وظيفة `restrictTo(...roles)` للتحقق من الرتبة.
- **`error.middleware.js`:** يعيد صياغة أخطاء Mongo (مثل تكرار الإيميل `11000` أو أخطاء التحقق `ValidationError`) إلى نصوص عربية/إنجليزية مهذبة ومفهومة.

---

## 4. API Endpoints Reference Summary (ملخص مسارات الـ API)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/auth/register` | إنشاء حساب مسافر جديد | ❌ |
| POST | `/api/auth/login` | تسجيل الدخول واستلام الـ Token | ❌ |
| POST | `/api/auth/google` | تسجيل الدخول عبر Google ID Token | ❌ |
| GET | `/api/users/profile` | جلب بيانات المسافر الحالي | ✅ |
| PATCH | `/api/users/profile` | تعديل بيانات البروفايل والصورة | ✅ |
| GET | `/api/experiences` | سرد التجارب السياحية مع الفلاتر | ❌ |
| GET | `/api/experiences/:id` | جلب تفاصيل تجربة معينة ومحطاتها | ❌ |
| POST | `/api/ai/curate` | تخطيط رحلة استكشافية ذكية | ❌ |
| POST | `/api/ai/story` | صياغة قصة روائية للذكريات | ❌ |
| POST | `/api/ai/visual` | تحليل صورة معمارية أو طبيعية بالذكاء الاصطناعي | ❌ |
| POST | `/api/upload/single` | رفع صورة منفردة إلى Cloudinary | ✅ |
| GET | `/api/settings/public` | جلب إعدادات الصيانة وشريط الإعلانات | ❌ |
| GET | `/api/admin/stats` | إحصائيات ولوحة تحكم المشرف | ✅ (Admin) |
