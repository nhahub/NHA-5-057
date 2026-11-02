# 📜 RULES & API REFERENCE | قواعد ودليل استخدام الـ API

وثيقة القواعد والدليل المرجعي لكيفية استدعاء واستخدام دوال الـ API داخل مشروع **Echo Egypt**، لضمان كتابة كود موحد ومنظم بين جميع أفراد الفريق.

---

## 📌 مكان الملف في المشروع
يقع ملف الـ API الأساسي في المسار:
```text
frontend/src/services/api.js
```

---

## 💻 الكود الكامل المعتمد لملف `api.js`:

```javascript
import axios from 'axios';

/**
 * 🌐 إعداد مثيل Axios الأساسي
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * 🔒 Request Interceptor: حقن التوكن تلقائياً
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * 📥 Response Interceptor: تبسيط البيانات ومعالجة الأخطاء
 */
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (
        typeof window !== 'undefined' &&
        !window.location.pathname.includes('/login')
      ) {
        window.location.href = '/login';
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'حدث خطأ غير متوقع أثناء الاتصال بالخادم';

    return Promise.reject(new Error(message));
  }
);

// ============================================================================
// 1. 🔐 AUTHENTICATION APIS (المصادقة وتسجيل الدخول)
// ============================================================================
export const authApi = {
  // إنشاء حساب جديد
  signup: (userData) => api.post('/auth/signup', userData),

  // تسجيل الدخول
  login: (credentials) => api.post('/auth/login', credentials),

  // تسجيل الدخول بواسطة جوجل (OAuth ID Token / Credential)
  googleLogin: (credentialOrData) => {
    const payload =
      typeof credentialOrData === 'string'
        ? { credential: credentialOrData }
        : credentialOrData;
    return api.post('/auth/google', payload);
  },

  // جلب بيانات المستخدم المسجل حالياً
  getMe: () => api.get('/auth/me'),

  // تسجيل الخروج
  logout: () => api.post('/auth/logout'),
};

// ============================================================================
// 2. 👤 USER PROFILE APIS (الملف الشخصي والحساب)
// ============================================================================
export const userApi = {
  // تحديث البيانات الشخصية (الاسم، الهاتف، البايو)
  updateProfile: (data) => api.patch('/users/me', data),

  // تغيير كلمة المرور
  changePassword: (passwords) => api.patch('/users/change-password', passwords),

  // تحديث الصورة الشخصية (FormData)
  updateProfileImage: (formData) =>
    api.patch('/users/update-me-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // حذف الحساب الشخصي
  deleteAccount: () => api.delete('/users/delete-me'),
};

// ============================================================================
// 3. 🏛️ EXPERIENCES APIS (المعالم والتجارب السياحية)
// ============================================================================
export const experiencesApi = {
  // استعراض جميع المعالم مع الفلاتر والبحث والصفحات
  getExperiences: (params = {}) => api.get('/experiences', { params }),

  // جلب تفاصيل معلم سياحي محدد بالـ ID
  getExperienceById: (id) => api.get(`/experiences/${id}`),

  // إضافة معلم سياحي جديد (Admin / Guide)
  createExperience: (data) => api.post('/experiences', data),

  // تعديل بيانات معلم سياحي
  updateExperience: (id, data) => api.patch(`/experiences/${id}`, data),

  // حذف معلم سياحي
  deleteExperience: (id) => api.delete(`/experiences/${id}`),
};

// ============================================================================
// 4. 📸 MEMORIES APIS (جدار الذكريات ومشاركات السياح)
// ============================================================================
export const memoriesApi = {
  // جلب منشورات الذكريات للمجتمع
  getMemories: (params = {}) => api.get('/memories', { params }),

  // جلب تفاصيل ذكرى محددة مع التعليقات
  getMemoryById: (id) => api.get(`/memories/${id}`),

  // نشر ذكرى جديدة مع صورة (FormData)
  createMemory: (formData) =>
    api.post('/memories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // الإعجاب / إلغاء الإعجاب بذكرى
  likeMemory: (id) => api.post(`/memories/${id}/like`),

  // حذف منشور ذكرى
  deleteMemory: (id) => api.delete(`/memories/${id}`),
};

// ============================================================================
// 5. 🗺️ TRIPS PLANNER APIS (تخطيط وتنظيم الرحلات)
// ============================================================================
export const tripsApi = {
  // جلب رحلات المستخدم المجدولة والسابقة
  getTrips: (params = {}) => api.get('/trips', { params }),

  // جلب تفاصيل رحلة محددة مع جدول الأيام
  getTripById: (id) => api.get(`/trips/${id}`),

  // إنشاء وتخطيط رحلة جديدة
  createTrip: (tripData) => api.post('/trips', tripData),

  // تعديل خط سير أو تفاصيل رحلة
  updateTrip: (id, tripData) => api.patch(`/trips/${id}`, tripData),

  // إلغاء أو حذف رحلة
  deleteTrip: (id) => api.delete(`/trips/${id}`),
};

// ============================================================================
// 6. 🛠️ ADMIN DASHBOARD APIS (لوحة تحكم الإدارة)
// ============================================================================
export const adminApi = {
  // جلب إحصائيات لوحة التحكم الرئيسية (KPIs)
  getAdminStats: () => api.get('/admin/stats'),

  // إدارة المستخدمين: جلب جميع المستخدمين
  getUsers: (params = {}) => api.get('/users', { params }),

  // جلب بيانات مستخدم محدد
  getUserById: (id) => api.get(`/users/${id}`),

  // تغيير رتبة المستخدم (Admin / Tourist / Guide)
  updateUserRole: (id, role) => api.patch(`/users/role/${id}`, { role }),

  // حظر أو حذف مستخدم
  deleteUser: (id) => api.delete(`/users/${id}`),

  // جلب أقسام وتصنيفات السياحة
  getCategories: () => api.get('/categories'),

  // جلب ومتابعة البلاغات والشكاوى
  getReports: (params = {}) => api.get('/reports', { params }),
};

// تصدير مثيل axios الأساسي كـ default
export default api;
```

---

## 📋 قواعد الاستخدام لفريق التطوير (Developer Rules):

1. **ممنوع استخدام `axios` المباشر:**  
   لا تقم بعمل `import axios from 'axios'` داخل صفحات الـ React؛ دائماً استورد الدوال من `services/api`.
2. **التوكن يمر تلقائياً:**  
   لا تقم بجلب التوكن يدوياً من الـ `localStorage`؛ ملف `api.js` يحقنه تلقائياً في كل ريكويست.
3. **البيانات المستلمة نظيفة فوراً:**  
   الردود تعود جاهزة دون الحاجة لكتابة `response.data.data`؛ يكفي قراءة الناتج مباشرة.
4. **التعامل مع الأخطاء:**  
   دائماً استخدم `try ... catch` حول استدعاءات الـ API لعرض رسائل الخطأ المناسبة للمستخدم:
   ```javascript
   try {
     const data = await experiencesApi.getExperiences();
   } catch (error) {
     alert(error.message);
   }
   ```

