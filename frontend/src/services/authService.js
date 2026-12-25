import api from './api';

export const login = (email, password) => api.post('/auth/login', { email, password });
export const changePassword = (data) => api.patch('/auth/password', data);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => api.post('/auth/reset-password', { token, password });
