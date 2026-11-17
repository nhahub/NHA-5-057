# 📡 Echo Egypt - REST API Documentation & Contract | توثيق الـ APIs

وثيقة رسمية وشاملة (API Contract) توضح جميع الـ Endpoints الخاصة بمشروع **Echo Egypt**، متضمنة الـ Methods، العناوين، الـ Headers، الـ Request Body، والـ Responses المتوقعة لتسهيل ربط الفرونت إند مع الباك إند.

---

## 🌐 1. المعلومات العامة (General Configuration)

* **Base URL:** `http://localhost:5000/api`
* **Default Headers:**
  ```http
  Content-Type: application/json
  ```
* **Protected Routes Header (عند تسجيل الدخول):**
  ```http
  Authorization: Bearer <YOUR_JWT_TOKEN>
  ```
* **الهيكل القياسي للردود (Standard JSON Response):**
  ```json
  // نجاح (Success)
  {
    "status": "success",
    "data": { ... }
  }

  // خطأ (Error / Fail)
  {
    "status": "fail",
    "message": "رسالة الخطأ هنا"
  }
  ```

---

## 🔐 2. موديول المصادقة (Authentication API)
> **المسار الأساسي:** `/api/auth`

### 1. إنشاء حساب جديد (Signup)
* **Method:** `POST`
* **URL:** `/api/auth/signup`
* **Access:** عام (Public)
* **Request Body:**
  ```json
  {
    "name": "أحمد محمد",
    "email": "ahmed@example.com",
    "password": "password123",
    "role": "tourist" // اختياري (tourist | guide)، الافتراضي: tourist
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "status": "success",
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "data": {
      "user": {
        "_id": "6723b123...",
        "name": "أحمد محمد",
        "email": "ahmed@example.com",
        "role": "tourist",
        "createdAt": "2026-10-30T10:00:00.000Z"
      }
    }
  }
  ```

---

### 2. تسجيل الدخول (Login)
* **Method:** `POST`
* **URL:** `/api/auth/login`
* **Access:** عام (Public)
* **Request Body:**
  ```json
  {
    "email": "ahmed@example.com",
    "password": "password123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "data": {
      "user": {
        "_id": "6723b123...",
        "name": "أحمد محمد",
        "email": "ahmed@example.com",
        "role": "tourist"
      }
    }
  }
  ```

---

### 3. جلب بيانات المستخدم الحالي (Get Current User)
* **Method:** `GET`
* **URL:** `/api/auth/me`
* **Access:** محمي (Protected - يتطلب Token)
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "_id": "6723b123...",
        "name": "أحمد محمد",
        "email": "ahmed@example.com",
        "role": "tourist"
      }
    }
  }
  ```

---

### 4. تسجيل الخروج (Logout)
* **Method:** `POST`
* **URL:** `/api/auth/logout`
* **Access:** محمي (Protected)
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "message": "تم تسجيل الخروج بنجاح"
  }
  ```

---

## 👤 3. موديول الملف الشخصي (User Profile API)
> **المسار الأساسي:** `/api/users`  
> *(جميع مسارات هذا القسم تتطلب توكن تسجيل الدخول)*

### 1. تعديل البيانات الشخصية (Update Profile)
* **Method:** `PATCH`
* **URL:** `/api/users/me`
* **Request Body:**
  ```json
  {
    "name": "أحمد علي",
    "phone": "+201012345678",
    "bio": "عاشق للسياحة واستكشاف معالم مصر القديمة"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "_id": "6723b123...",
        "name": "أحمد علي",
        "phone": "+201012345678",
        "bio": "عاشق للسياحة واستكشاف معالم مصر القديمة"
      }
    }
  }
  ```

---

### 2. تغيير كلمة المرور (Change Password)
* **Method:** `PATCH`
* **URL:** `/api/users/change-password`
* **Request Body:**
  ```json
  {
    "currentPassword": "password123",
    "newPassword": "newSecretPassword456"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "message": "تم تحديث كلمة المرور بنجاح"
  }
  ```

---

### 3. تحديث الصورة الشخصية (Update Profile Image)
* **Method:** `PATCH`
* **URL:** `/api/users/update-me-image`
* **Header:** `Content-Type: multipart/form-data`
* **Form Field:** `image` (ملف الصورة)
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "profileImage": "https://res.cloudinary.com/echo-egypt/image/upload/..."
    }
  }
  ```

---

## 🏛️ 4. موديول المعالم والتجارب (Experiences API)
> **المسار الأساسي:** `/api/experiences`

### 1. استعراض قائمة المعالم السياحية مع الفلترة (Get All Experiences)
* **Method:** `GET`
* **URL:** `/api/experiences`
* **Query Parameters (اختيارية):**
  - `city`: المحافظة (مثال: `Cairo`, `Giza`, `Luxor`, `Aswan`, `Alexandria`, `Red Sea`)
  - `category`: التصنيف (مثال: `Historical`, `Coastal`, `Adventure`, `Cultural`)
  - `minPrice` / `maxPrice`: نطاق السعر بالجنيه
  - `search`: كلمة البحث بالاسم
  - `page`: رقم الصفحة (افتراضي: 1)
  - `limit`: عدد العناصر في الصفحة (افتراضي: 10)
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "results": 2,
    "total": 45,
    "page": 1,
    "data": {
      "experiences": [
        {
          "_id": "exp01",
          "title": "أهرامات الجيزة وأبو الهول",
          "city": "Giza",
          "category": "Historical",
          "price": 250,
          "rating": 4.9,
          "reviewsCount": 1280,
          "coverImage": "https://...",
          "shortDescription": "جولة تاريخية فريدة في قلب الحضارة الفرعونية."
        }
      ]
    }
  }
  ```

---

### 2. تفاصيل معلم سياحي محدد (Get Experience by ID)
* **Method:** `GET`
* **URL:** `/api/experiences/:id`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "experience": {
        "_id": "exp01",
        "title": "أهرامات الجيزة وأبو الهول",
        "city": "Giza",
        "category": "Historical",
        "price": 250,
        "rating": 4.9,
        "gallery": ["https://img1...", "https://img2..."],
        "description": "تفاصيل الرحلة والأنشطة المتاحة وساعات العمل...",
        "coordinates": { "lat": 29.9792, "lng": 31.1342 },
        "duration": "4 ساعات"
      }
    }
  }
  ```

---

### 3. إضافة معلم سياحي جديد (Create Experience)
* **Method:** `POST`
* **URL:** `/api/experiences`
* **Access:** خاص بالمشرفين (Admin / Guide)
* **Request Body:**
  ```json
  {
    "title": "معبد الكرنك بالأقصر",
    "city": "Luxor",
    "category": "Historical",
    "price": 200,
    "coverImage": "https://...",
    "description": "أكبر دور عبادة أثرية في العالم القديم.",
    "duration": "3 ساعات"
  }
  ```

---

## 📸 5. موديول جدار الذكريات والمجتمع (Memories API)
> **المسار الأساسي:** `/api/memories`

### 1. استعراض جدار الذكريات (Get Memories Feed)
* **Method:** `GET`
* **URL:** `/api/memories`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "results": 5,
    "data": {
      "memories": [
        {
          "_id": "mem01",
          "user": {
            "_id": "usr01",
            "name": "سارة أحمد",
            "profileImage": "https://..."
          },
          "image": "https://...",
          "caption": "غروب الشمس الساحر من جزيرة الفنتين بأسوان 🌅",
          "location": "Aswan",
          "likesCount": 42,
          "isLiked": false,
          "createdAt": "2026-10-29T18:20:00.000Z"
        }
      ]
    }
  }
  ```

---

### 2. مشاركة ذكرى جديدة (Share a Memory)
* **Method:** `POST`
* **URL:** `/api/memories`
* **Access:** محمي (Protected)
* **Header:** `Content-Type: multipart/form-data`
* **Form Fields:**
  - `image`: ملف الصورة المرفوعة
  - `caption`: النص والوصف
  - `location`: المحافظة أو المكان
* **Success Response (201 Created):**
  ```json
  {
    "status": "success",
    "data": {
      "memory": {
        "_id": "mem02",
        "caption": "تجربة الغطس في رأس محمد بشرم الشيخ",
        "location": "Sharm El Sheikh",
        "image": "https://..."
      }
    }
  }
  ```

---

### 3. الإعجاب بذكرى (Like / Unlike Memory)
* **Method:** `POST`
* **URL:** `/api/memories/:id/like`
* **Access:** محمي (Protected)
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "likesCount": 43,
    "isLiked": true
  }
  ```

---

## 🗺️ 6. موديول تخطيط الرحلات (Trips Planner API)
> **المسار الأساسي:** `/api/trips`  
> *(جميع مسارات هذا القسم تتطلب توكن)*

### 1. جلب رحلات المستخدم (Get User Trips)
* **Method:** `GET`
* **URL:** `/api/trips`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "trips": [
        {
          "_id": "trip01",
          "title": "عطلة نهاية الأسبوع في سيوة",
          "startDate": "2026-11-15",
          "endDate": "2026-11-18",
          "status": "upcoming",
          "budget": 4500,
          "mood": "Relaxing",
          "destinationsCount": 4
        }
      ]
    }
  }
  ```

---

### 2. إنشاء رحلة جديدة (Create Custom Trip)
* **Method:** `POST`
* **URL:** `/api/trips`
* **Request Body:**
  ```json
  {
    "title": "جولة نيلية بين الأقصر وأسوان",
    "startDate": "2026-12-01",
    "endDate": "2026-12-05",
    "budget": 8000,
    "mood": "Historical",
    "itinerary": [
      {
        "day": 1,
        "activities": ["زيارة معبد الكرنك", "جولة في سوق الأقصر"]
      },
      {
        "day": 2,
        "activities": ["وادي الملوك", "معبد حتشبسوت"]
      }
    ]
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "status": "success",
    "data": {
      "trip": {
        "_id": "trip02",
        "title": "جولة نيلية بين الأقصر وأسوان",
        "status": "planned"
      }
    }
  }
  ```

---

## 🛠️ 7. موديول لوحة الإدارة (Admin Dashboard API)
> **المسار الأساسي:** `/api/admin` و `/api/users`  
> *(خاص فقط بالمشرفين `role: "admin"`)*

### 1. إحصائيات لوحة التحكم (Admin KPI Stats)
* **Method:** `GET`
* **URL:** `/api/admin/stats`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "data": {
      "totalUsers": 1420,
      "activeExperiences": 68,
      "totalTripsPlanned": 512,
      "pendingMemoriesReview": 14
    }
  }
  ```

---

### 2. إدارة المستخدمين (Get All Users)
* **Method:** `GET`
* **URL:** `/api/users`
* **Query Parameters:** `page`, `limit`, `role`, `search`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "results": 10,
    "total": 1420,
    "data": {
      "users": [
        {
          "_id": "usr01",
          "name": "محمود إبراهيم",
          "email": "mahmoud@example.com",
          "role": "tourist",
          "status": "active"
        }
      ]
    }
  }
  ```

---

### 3. ترقية أو تعديل دور المستخدم (Update User Role)
* **Method:** `PATCH`
* **URL:** `/api/users/role/:id`
* **Request Body:**
  ```json
  {
    "role": "admin" // tourist | guide | admin
  }
  ```

---

### 4. حظر أو حذف مستخدم (Delete / Ban User)
* **Method:** `DELETE`
* **URL:** `/api/users/:id`
* **Success Response (200 OK):**
  ```json
  {
    "status": "success",
    "message": "تم حذف الحساب بنجاح"
  }
  ```

---

## ⚠️ 8. جدول رموز الأخطاء (HTTP Status Codes)

| الرمز (Status Code) | المعنى | السبب المتوقع |
| :--- | :--- | :--- |
| **`200 OK`** | نجاح العملية | تم جلب أو تعديل البيانات بنجاح. |
| **`201 Created`** | تم الإنشاء بنجاح | تم إنشاء حساب، معلم سياحي، أو رحلة جديدة. |
| **`400 Bad Request`** | طلب غير صالح | نقص في بيانات الـ Request Body أو بيانات غير صحيحة. |
| **`401 Unauthorized`** | غير مصرح | التوكن غير موجود أو منتهي الصلاحية. |
| **`403 Forbidden`** | ممنوع الوصول | المستخدم لا يملك الصلاحية (مثلاً مستخدم عادي يحاول فتح صفحة أدمن). |
| **`404 Not Found`** | غير موجود | العنصر أو الرابط غير موجود بالسيرفر. |
| **`500 Internal Error`** | خطأ بالسيرفر | خطأ داخلي في الخادم أو قاعدة البيانات. |

