import axios from 'axios';

/**
 * 🌐 إعداد مثيل Axios الأساسي
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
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
    // When sending FormData, delete Content-Type so Axios/browser sets multipart boundary automatically
    if (config.data instanceof FormData && config.headers) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
        config.headers.delete('content-type');
      } else {
        delete config.headers['Content-Type'];
        delete config.headers['content-type'];
      }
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
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('echo:auth-expired'));
        }
      }

      if (
        error.response?.status === 503 &&
        error.response?.data?.code === 'MAINTENANCE_MODE'
      ) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('echo:maintenance'));
        }
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        'An unexpected error occurred while communicating with the server.';

      return Promise.reject(new Error(message));
    }
);

// ============================================================================
// 1. 🔐 AUTHENTICATION APIS (المصادقة وتسجيل الدخول)
// ============================================================================
export const authApi = {
  // إنشاء حساب جديد
  signup: (userData) => api.post('/auth/signup', userData),

  // تسجيل الدخول بالبريد وكلمة المرور
  login: (credentials) => api.post('/auth/login', credentials),

  // تسجيل الدخول بواسطة جوجل (OAuth ID Token / Credential)
  googleLogin: (credentialOrData) => {
    const payload =
      typeof credentialOrData === 'string'
        ? { credential: credentialOrData }
        : credentialOrData;
    return api.post('/auth/google', payload);
  },

  // تبادل رمز OAuth المؤقت المشفر بالجلسة بأمان
  exchangeOAuthCode: (code) => api.post('/auth/exchange-code', { code }),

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

  // تحديث الصورة الشخصية (FormData أو JSON)
  updateProfileImage: (formData) => api.patch('/users/update-me-image', formData),

  // حذف الحساب الشخصي
  deleteAccount: () => api.delete('/users/delete-me'),
};

// ============================================================================
// 2.5 📤 FILE UPLOAD APIS (رفع الملفات والصور)
// ============================================================================
export const uploadApi = {
  uploadSingle: (formData) => api.post('/upload/single', formData),
  uploadMultiple: (formData) => api.post('/upload/multiple', formData),
};

// ============================================================================
// 3. 🏛️ EXPERIENCES APIS (المعالم والتجارب السياحية)
// ============================================================================
export const experiencesApi = {
  // استعراض جميع المعالم مع الفلاتر والبحث والصفحات (mood, budget, duration, location, search)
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

  // جلب كافة ذكريات مستخدم محدد
  getUserMemories: (userId) => api.get(`/memories/user/${userId}`),

  // جلب تفاصيل ذكرى محددة مع التعليقات
  getMemoryById: (id) => api.get(`/memories/${id}`),

  // نشر ذكرى جديدة مع صورة (FormData أو JSON)
  createMemory: (data) => api.post('/memories', data),

  // الإعجاب / إلغاء الإعجاب بذكرى
  likeMemory: (id) => api.post(`/memories/${id}/like`),

  // إضافة تعليق / تأمل على ذكرى
  addComment: (id, data) => api.post(`/memories/${id}/comments`, data),

  // حذف تعليق من ذكرى
  deleteComment: (id, commentId) => api.delete(`/memories/${id}/comments/${commentId}`),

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

  // إضافة معلم أو تجربة لرحلة محددة
  addExperienceToTrip: (id, experienceId) => api.patch(`/trips/${id}/experiences`, { experienceId }),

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
  getCategories: () => api.get('/admin/categories'),

  // جلب ومتابعة البلاغات والشكاوى
  getReports: (params = {}) => api.get('/reports', { params }),

  // جلب إعدادات المنصة
  getSettings: () => api.get('/admin/settings'),
};

// ============================================================================
// 6.5 🚩 REPORTS & SETTINGS APIS (البلاغات والإعدادات العامة)
// ============================================================================
export const reportsApi = {
  create: (data) => api.post('/reports', data),
};

export const settingsApi = {
  getPublic: () => api.get('/settings/public'),
};

// ============================================================================
// 7. 🌤️ WEATHER API (خدمة الطقس الحي)
// ============================================================================
export const weatherApi = {
  getWeather: (params = {}) => api.get('/weather', { params }),
};

// تصدير مثيل axios الأساسي كـ default
export default api;
