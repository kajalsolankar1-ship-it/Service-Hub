import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('servicehub_user') || 'null');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

// Global response error handler
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('servicehub_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser  = (data) => API.post('/auth/register', data);
export const loginUser     = (data) => API.post('/auth/login', data);
export const getMe         = ()     => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// ── Services ──────────────────────────────────────────────────────────────────
export const getServices     = (params) => API.get('/services', { params });
export const getServiceById  = (id)     => API.get(`/services/${id}`);
export const getFeatured     = ()       => API.get('/services/featured');
export const getCategories   = ()       => API.get('/services/categories');
export const createService   = (data)   => API.post('/services', data);
export const updateService   = (id, d)  => API.put(`/services/${id}`, d);
export const deleteService   = (id)     => API.delete(`/services/${id}`);
export const addReview       = (id, d)  => API.post(`/services/${id}/review`, d);

// ── Bookings ──────────────────────────────────────────────────────────────────
export const createBooking = (data) => API.post('/bookings', data);
export const getMyBookings = ()     => API.get('/bookings/my');
export const cancelBooking = (id)   => API.put(`/bookings/${id}/cancel`);

// ── Admin ─────────────────────────────────────────────────────────────────────
export const getAdminStats         = ()     => API.get('/admin/stats');
export const getAdminServices      = (p)    => API.get('/admin/services', { params: p });
export const getAdminUsers         = ()     => API.get('/admin/users');
export const toggleFeatured        = (id)   => API.put(`/admin/services/${id}/toggle-featured`);
export const toggleVerified        = (id)   => API.put(`/admin/services/${id}/toggle-verified`);
export const adminDeleteUser       = (id)   => API.delete(`/admin/users/${id}`);
export const getAllBookings         = ()     => API.get('/bookings/all');

export default API;