import api from './axios';

// User
export const signupUser = (data) => api.post('/auth/user/signup', data);
export const loginUser = (data) => api.post('/auth/user/login', data);

// Doctor
export const signupDoctor = (data) => api.post('/auth/doctor/signup', data);
export const loginDoctor = (data) => api.post('/auth/doctor/login', data);

// Admin
export const loginAdmin = async (data) => {
  try {
    const response = await api.post('/auth/admin/login', data);
    return response;
  } catch (error) {
    console.error('❌ Admin login API error:', error.response?.data || error.message);
    throw error;
  }
};

// Supervisor
export const loginSupervisor = async (data) => {
  try {
    const response = await api.post('/supervisor/login', data);
    return response;
  } catch (error) {
    console.error('❌ Supervisor login API error:', error.response?.data || error.message);
    throw error;
  }
};

// Profile management
export const updateProfile = (data) => api.put('/auth/profile', data);
export const updatePassword = (data) => api.put('/auth/password', data);

// Password reset
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const validateResetToken = (token) => api.post('/auth/validate-reset-token', { token });
export const resetPassword = (data) => api.post('/auth/reset-password', data);