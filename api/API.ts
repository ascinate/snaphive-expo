import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://snaphive-backend.onrender.com/api',
  timeout: 60000, // Onrender can take ~50s to wake up
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const registerUser = (data: any) => api.post('/auth/register', data);
export const verifyOtp = (data: any) => api.post('/auth/verify-otp', data);
export const loginUser = (data: any) => api.post('/auth/login', data);
export const forgotPassword = (data: any) => api.post('/auth/forgot-password', data);
export const resetPassword = (data: any) => api.post('/auth/reset-password', data);
export const resendOtp = (data: any) => api.post('/auth/resend-otp', data);

// Profile endpoints
export const updateProfile = (data: any) => api.put('/auth/update-profile', data);

// Hive endpoints
export const getHives = () => api.get('/hives');
export const getPublicHives = () => api.get('/hives/feed/public');
export const createHive = (data: any) => api.post('/hives', data);
export const getHiveDetails = (id: string) => api.get(`/hives/${id}`);
export const deleteHive = (id: string) => api.delete(`/hives/${id}`);
export const uploadHiveMedia = (id: string, type: 'images' | 'videos', urls: string[]) => 
  api.post(`/hives/${id}/${type}`, type === 'images' ? { images: urls } : { videos: urls });
export const inviteMember = (id: string, data: any) => api.post(`/hives/${id}/invite`, data);
export const updateHive = (id: string, data: any) => api.put(`/hives/${id}`, data);

// Notification endpoints
export const getNotifications = () => api.get('/notifications');

export default api;
