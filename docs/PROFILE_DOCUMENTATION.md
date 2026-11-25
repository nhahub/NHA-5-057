# 👤 Echo Egypt - Profile Module Documentation
> **دليل توثيق نظام والملف الشخصي للمسافر (Profile System)**

---

## 1. Overview (نظرة عامة)
نظام الملف الشخصي (`Profile`) في منصة **Echo Egypt** يمثل المساحة المخصصة لكل مسافر لتوثيق رحلاته، تدوين ذكرياته وتجاربه التراثية، استعراض الملاذات المحفوظة، وتحديث بياناته الشخصية بصورة ورتبة تعكس هويته في مجتمع الاستكشاف الهادئ.

---

## 2. Profile File Map (خريطة ملفات البروفايل الكاملة)

### 2.1. Frontend Files (الواجهة الأمامية):
1. **`frontend/src/pages/Profile.jsx`:**
   - الصفحة الرئيسية للبروفايل.
   - مسؤولة عن جلب بيانات المسافر، التحقق من تسجيل الدخول، استعراض الإحصائيات (عدد الرحلات، الذكريات، الملاذات المحفوظة)، وإدارة التنقل بين الأقسام.
2. **`frontend/src/pages/EditProfile.jsx`:**
   - صفحة مخصصة ومفصلة لتحديث بيانات الحساب (الاسم، النبذة الشخصية `Bio`، رقم الهاتف، الموقع الجغرافي).
3. **`frontend/src/components/profile/ProfileHero.jsx`:**
   - الجزء العلوي من صفحة البروفايل.
   - يحتوي على: صورة الغلاف التراثية، الصورة الشخصية للمسافر مع زر التغيير السريع، اسم المسافر، إيميله، شارة الرتبة (`Voyager` أو `Admin`)، وإحصائيات سريعة (`Trips Planned`, `Memories Penned`, `Sanctuaries Saved`).
4. **`frontend/src/components/profile/ProfileTabs.jsx`:**
   - شريط التبويبات الفاخر للتنقل السلس بين:
     - 🗺️ **Trips:** رحلات ومخططات المسافر.
     - 📖 **Memories:** الذكريات والقصص التي كتبها.
     - 🔖 **Saved:** التجارب المحفوظة في قائمة الأمنيات.
5. **`frontend/src/components/profile/ProfileTrips.jsx`:**
   - مكون استعراض كروت الرحلات المحفوظة مع إمكانية متابعة مسار الرحلة (`TripProgress.jsx`).
6. **`frontend/src/components/profile/ProfileMemories.jsx`:**
   - مكون استعراض بطاقات الذكريات المنشورة بواسطة المسافر مع صورها التراثية وتاريخ التدوين.
7. **`frontend/src/components/profile/ProfileSaved.jsx`:**
   - مكون استعراض شبكة التجارب والملاذات التي حفظها المسافر مع أسعارها وروابط حجزها وتفاصيلها.
8. **`frontend/src/components/EditProfileModal.jsx` & `EditProfileComponent.jsx`:**
   - نوافذ منبثقة ومكونات مدمجة تتيح تعديل الحساب ورفع الصورة في أي صفحة دون الحاجة لمغادرتها.
9. **`frontend/src/context/AuthContext.jsx`:**
   - إدارة حالة تسجيل الدخول، تخزين كائن المستخدم في `localStorage`، وتوفير دالة `updateUser(newData)`.

### 2.2. Backend Files (الخلفية وقاعدة البيانات):
1. **`backend/src/models/user.model.js`:**
   - نموذج الـ Schema في MongoDB.
   - يحتوي على:
     - `name`: اسم المسافر.
     - `email`: البريد الإلكتروني.
     - `image`: رابط صورة البروفايل المخزنة على Cloudinary.
     - `bio`: نبذة قصيرة عن اهتمامات السفر والتراث.
     - `location`: المدينة أو الدولة (مثل "القاهرة، مصر").
     - `phone`: رقم الهاتف للتواصل.
     - `role`: رتبة الحساب (`voyager`, `admin`, `reports_manager`).
     - `savedExperiences`: مصفوفة معرّفات التجارب المحفوظة.
2. **`backend/src/controllers/user.controller.js`:**
   - `getProfile`: استرجاع بيانات المسافر الحالي عبر الـ ID المستخرج من الـ JWT Token.
   - `updateProfile`: تحديث الاسم والـ bio والموقع ورقم الهاتف والصورة بعد التحقق من صحتها.
3. **`backend/src/controllers/upload.controller.js`:**
   - معالجة رفع الصورة الشخصية الجديدة وحفظها في مجلد مخصص على Cloudinary وإرجاع الرابط الآمن `secure_url`.
4. **`backend/src/routes/user.routes.js`:**
   - المسارات المحمية بـ `protect`:
     - `GET /api/users/profile` -> جلب الملف الشخصي.
     - `PATCH /api/users/profile` -> تحديث الملف الشخصي.

---

## 3. Profile Features & User Journey (رحلة المستخدم داخل البروفايل)

```
1. المسافر يدخل إلى /profile
         ↓
2. ProtectedRoute يتحقق من وجود Token
         ↓
3. يتم استدعاء GET /api/users/profile
         ↓
4. ProfileHero يعرض الصورة والاسم والشارة (Admin / Voyager)
         ↓
5. التبديل بين التبويبات (Trips / Memories / Saved):
   - Trips: استعراض رحلات المسافر والتواريخ
   - Memories: قراءة قصص المسافر
   - Saved: تصفح التجارب المحفوظة
         ↓
6. عند الرغبة في التعديل:
   - الضغط على "Edit Profile"
   - إمكانية اختيار صورة جديدة من الجهاز (تُرفع فوراً إلى Cloudinary)
   - تعديل الاسم والموقع والنبذة
   - استدعاء PATCH /api/users/profile وتحديث الـ AuthContext تلقائياً
```

---

## 4. Key Security & Best Practices (الأمان وأفضل الممارسات)
1. **الحماية بالـ JWT:** لا يمكن تعديل أو جلب بيانات البروفايل لأي مسافر إلا بوجود `Bearer Token` صالح وموقع من السيرفر.
2. **عزل الصلاحيات:** لا يمكن للمستخدم العادي ترقية نفسه إلى `admin`؛ حيث يتم حظر تعديل حقل `role` إلا من خلال مسارات الإدارة المخصصة.
3. **التعامل مع الصور:** في حالة تعطل رابط الصورة أو فشل تحميله، يقوم `Navbar` و `ProfileHero` بتفعيل `avatarError` وعرض أول حرف من اسم المسافر كأيقونة أنيقة بلون نيلي ذهبي.
