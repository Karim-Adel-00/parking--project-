import axios from "axios";

const API_BASE_URL = "http://localhost:3001/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// إضافة token للطلبات إذا كان موجوداً
api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("employeeToken") || localStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// التعامل مع أخطاء المصادقة
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // إزالة tokens في حالة انتهاء الصلاحية
      localStorage.removeItem("employeeToken");
      localStorage.removeItem("adminToken");
      // إعادة التوجيه لصفحة تسجيل الدخول
      if (window.location.pathname.startsWith("/admin")) {
        window.location.href = "/admin";
      } else {
        window.location.href = "/checkpoint";
      }
    }
    return Promise.reject(error);
  }
);

// البوابات والمناطق
export const getGates = () => api.get("/master/gates");
export const getZonesByGate = (gateId) =>
  api.get(`/master/zones?gateId=${gateId}`);

// المصادقة
export const loginEmployee = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  localStorage.setItem("employeeToken", response.data.token);
  return response.data;
};

export const loginAdmin = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  localStorage.setItem("adminToken", response.data.token);
  return response.data;
};

// التذاكر
export const checkinTicket = (data) => api.post("/tickets/checkin", data);
export const checkoutTicket = (
  ticketId,
  forceConvertToVisitor = false
) => api.post("/tickets/checkout", { ticketId, forceConvertToVisitor });
export const getTicket = (ticketId) => api.get(`/tickets/${ticketId}`);

// الاشتراكات
export const getSubscription = (subscriptionId) =>
  api.get(`/subscriptions/${subscriptionId}`);

// إدارة المشرفين - الموظفين
export const getEmployees = () => api.get("/admin/users");

export const createEmployee = async (employeeData) => {
  try {
    const response = await api.post("/admin/users", employeeData);
    return response.data; // ✅ رجّع البيانات اللي السيرفر بيرد بيها
  } catch (error) {
    console.error(
      "❌ Error creating employee:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateEmployee = (id, employeeData) =>
  api.put(`/admin/users/${id}`, employeeData);
export const deleteEmployee = (id) => api.delete(`/admin/users/${id}`);

// ✅ التقارير (معدلة)
export const getParkingStateReport = async () => {
  const response = await api.get("/admin/reports/parking-state");
  return response.data; // ✅ رجّع البيانات فقط
};

// إدارة المناطق
export const updateZoneStatus = (zoneId, open) =>
  api.put(`/admin/zones/${zoneId}/open`, { open });

// إدارة الفئات
export const updateCategoryRates = (categoryId, rates) =>
  api.put(`/admin/categories/${categoryId}`, rates);

// إدارة أوقات الذروة
export const addRushHours = (rushHoursData) =>
  api.post("/admin/rush-hours", rushHoursData);
export const getRushHours = () => api.get("/admin/rush-hours");
export const deleteRushHours = (id) => api.delete(`/admin/rush-hours/${id}`);

// إدارة الإجازات
export const addVacation = (vacationData) =>
  api.post("/admin/vacations", vacationData);
export const getVacations = () => api.get("/admin/vacations");
export const deleteVacation = (id) => api.delete(`/admin/vacations/${id}`);

// تسجيل الخروج
export const logout = () => {
  localStorage.removeItem("employeeToken");
  localStorage.removeItem("adminToken");
};

export default api;
