# 🎨 Echo Egypt - Frontend Architecture & Structure Documentation
> **دليل توثيق الهيكل البرمجي للواجهة الأمامية (Frontend Architecture)**

---

## 1. Overview & Core Tech Stack (نظرة عامة والتقنيات المستخدمة)
الواجهة الأمامية مصممة كـ **Single Page Application (SPA)** حديثة وفاخرة تتناسب مع هوية السفر البطيء والتراث المصري الأصيل:
- **Core Library:** React 19 (Hooks, Context API, Suspense, Lazy Loading)
- **Build Tool & Bundler:** Vite (v8.x) مع تجميع سريع بتقنية Rolldown
- **Routing:** React Router DOM (v7.x) مع حماية المسارات (`ProtectedRoute`)
- **Styling & Design System:** Tailwind CSS (v4.x) مع لوحة ألوان دافئة ومخصصة:
  - لون الرمل والخلفية التراثية: `#FFF9EE` و `#FAF7F0`
  - اللون النيلي التراثي: `#006375`
  - اللون الذهبي الصحراوي: `#B47B10` و `#936C17`
  - خط العناوين: Serif فاخر، وخط المتن: Sans عصري ومريح للقراءة
- **Iconography:** Lucide React
- **Interactive Maps:** Leaflet + React Leaflet مع بلاطات CARTO Voyager
- **HTTP Client:** Axios مخصص مع معترضات التوكن التلقائية (Interceptors)

---

## 2. Directory Structure (شجرة الملفات والمجلدات)

```
frontend/
├── index.html                       # القالب الأساسي وخطوط Google Fonts
├── vite.config.js                   # إعدادات Vite ومسارات البروكسي
├── tailwind.config.js               # تخصيص ثيم الألوان والخطوط
├── public/                          # الصور والأيقونات الثابتة (echo-logo, hero images)
└── src/
    ├── main.jsx                     # نقطة دخول التطبيق وتركيب Contexts
    ├── App.jsx                      # مدير المسارات المركزي وربط الصفحات
    ├── index.css                    # استيراد خطوط وتخصيصات Tailwind CSS
    │
    ├── context/                     # إدارة الحالة العامة (Global State)
    │   ├── AuthContext.jsx          # حالة المستخدم، التوكن، الصلاحيات، تسجيل الخروج
    │   └── AdminThemeContext.jsx    # ثيم لوحة التحكم وإعدادات المشرفين
    │
    ├── components/                  # المكونات القابلة لإعادة الاستخدام
    │   ├── Navbar.jsx               # الشريط العلوي الثابت مع الإعلانات والبروفايل
    │   ├── Footer.jsx               # التذييل السفلي وروابط الاستكشاف والتراث
    │   ├── ProtectedRoute.jsx       # حماية الصفحات وإعادة توجيه الزوار إلى /login
    │   ├── ScrollToTop.jsx          # إعادة التمرير للأعلى عند تغيير الصفحة
    │   ├── MapPreview.jsx           # خريطة تفاعلية لعرض مواقع المعالم والتجارب
    │   ├── MoodSelector.jsx         # كارت اختيار الأجواء (11 وسم مع التفاف ذكي)
    │   ├── PreferencesModal.jsx     # نافذة تفضيلات المسافر وتخصيص الرحلات
    │   ├── ReportModal.jsx          # نافذة تقديم الشكاوى والبلاغات
    │   │
    │   ├── ai/                      # مكونات الذكاء الاصطناعي (AI Curator)
    │   │   ├── AiWelcomeScreen.jsx  # واجهة الترحيب، لوحة النيل المتحركة، واختيار الأنماط
    │   │   ├── AiChatBubble.jsx     # فقاعات رسائل المحادثة (المستخدم والـ AI)
    │   │   ├── AiInputDock.jsx      # شريط الإدخال العائم، زر الرفع، وإرفاق الصور
    │   │   └── AiMessageFormatter.jsx# منسق نصوص الماركداون، كروت الأيام، وحذف النجوم
    │   │
    │   ├── home/                    # مكونات الصفحة الرئيسية
    │   │   ├── HomeHero.jsx         # البانر الترحيبي والبحث الشامل والإحصائيات
    │   │   └── HomeStoryEngine.jsx  # منصة عرض القصص التراثية والمذكرات المسموعة
    │   │
    │   ├── profile/                 # مكونات صفحة البروفايل
    │   │   ├── ProfileHero.jsx      # غلاف البروفايل، الصورة، الاسم، والرتبة
    │   │   ├── ProfileTabs.jsx      # أزرار التبديل بين الرحلات، الذكريات، والمحفوظات
    │   │   ├── ProfileTrips.jsx     # عرض رحلات المسافر المحفوظة وجداولها
    │   │   ├── ProfileMemories.jsx  # عرض الذكريات والقصص التي دونها المسافر
    │   │   └── ProfileSaved.jsx     # التجارب والملاذات التي حفظها المسافر في السلة
    │   │
    │   └── admin/                   # مكونات لوحة تحكم الإدارة والمشرفين
    │       ├── AdminSidebar.jsx     # القائمة الجانبية لإدارة المنصة
    │       ├── AdminHeader.jsx      # الهيدر العلوي وبحث المشرفين
    │       ├── AdminTable.jsx       # جداول بيانات المستخدمين والتجارب
    │       └── AdminMapPicker.jsx   # محدد الخرائط التفاعلي لإضافة إحداثيات المعالم
    │
    ├── pages/                       # صفحات التطبيق الرئيسية
    │   ├── Home.jsx                 # الصفحة الرئيسية (Landing & Discovery)
    │   ├── Explore.jsx              # صفحة استكشاف كافة التجارب مع فلاتر المحافظات
    │   ├── ExperienceDetails.jsx    # تفاصيل التجربة، المحطات، حجز الموعد، والخريطة
    │   ├── Memories.jsx             # مجتمع المسافرين وقراءة ذكريات وتدوينات السفر
    │   ├── MemoryDetails.jsx        # تفاصيل الذكرى، صور الرحلة، والتعليقات
    │   ├── CreateMemory.jsx         # كتابة وتدوين ذكرى جديدة مع رفع الصور
    │   ├── Trips.jsx                # مخطط الرحلات وإدارة الجداول اليومية
    │   ├── TripProgress.jsx         # متابعة مسار الرحلة الحية ونقاط التوقف
    │   ├── Saved.jsx                # التجارب المحفوظة وقائمة الرغبات
    │   ├── Reports.jsx              # متابعة البلاغات للمستخدم العادي
    │   ├── Login.jsx                # تسجيل الدخول وإنشاء حساب مع دعم Google
    │   ├── Profile.jsx              # الملف الشخصي وإحصائيات المسافر
    │   ├── EditProfile.jsx          # تعديل بيانات الحساب والصورة الشخصية
    │   ├── AiCurator.jsx            # صفحة المرشد الذكي والمحادثة المباشرة
    │   └── admin/                   # صفحات المشرفين (Dashboard, Experiences, Users...)
    │
    ├── hooks/                       # الـ Custom Hooks لإدارة المنطق المشترك
    │   └── useAiChat.js             # منطق محادثة الذكاء الاصطناعي، رفع الصور، وتغيير الأنماط
    │
    ├── services/                    # طبقة الاتصال بالباك إند والتخزين المحلي
    │   ├── api.js                   # مثيل Axios المركزي ومسارات الاستدعاء
    │   ├── admin.service.js         # خدمات المشرفين وإحصائيات الداشبورد
    │   ├── savedManager.js          # إدارة المعالم المحفوظة محلياً وفي السيرفر
    │   ├── tripManager.js           # منطق إدارة وتخطيط الرحلات
    │   └── tripsStorage.js          # التخزين الاحتياطي للرحلات في المتصفح
    │
    └── layouts/                     # الهياكل والتغليفات العامة
        ├── AdminAccess.jsx          # بوابة حماية لوحة المشرفين
        ├── AdminLayout.jsx          # الهيكل العام للوحة المشرفين
        └── RoleGate.jsx             # تقييد الوصول بحسب صلاحية المستخدم
```

---

## 3. Data Flow & State Management (تدفق البيانات وإدارة الحالة)

```
User Action (Click/Input)
        ↓
Component / Hook State (e.g. useAiChat, useState)
        ↓
API Service Call (frontend/src/services/api.js)
        ↓  (Axios Interceptor adds Bearer Token)
Backend Express API (http://localhost:5000/api/...)
        ↓
Response Received
        ↓
Global Context (AuthContext) / Local Component State Updated
        ↓
UI Re-renders with Smooth Transitions
```

### 3.1. Authentication Context (`AuthContext.jsx`)
- يخزن بيانات المسافر في `localStorage`:
  - `user`: الكائن الكامل (الاسم، البريد، الصورة، النبذة، الرتبة).
  - `token`: مفتاح الـ JWT المستخدم في معترضات Axios.
- يوفر دوال: `login()`, `logout()`, `updateUser()`, ودوال فحص الصلاحيات: `isAdmin`, `isReportsManager`.

---

## 4. Key Performance & Architecture Highlights
1. **Lazy Loading للأدمن:** تم فصل لوحة المشرفين عبر `React.lazy` لتقليل حجم الحزمة الابتدائية (Initial Bundle) وتسريع تحميل الموقع للزوار العاديين.
2. **CARTO Voyager Tiles:** تم استبدال بلاطات OpenStreetMap القديمة ببلاطات CARTO Voyager لتجنب أخطاء حظر الـ 403.
3. **تصميم Responsive كامل:** متوافق مع كافة مقاسات الشاشات (الهواتف الذكية، الأجهزة اللوحية، الشاشات العريضة).
