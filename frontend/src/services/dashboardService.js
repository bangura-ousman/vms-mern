import api from './api';

export const getStats = (branch) => api.get('/dashboard/stats', { params: { branch: branch || undefined } });