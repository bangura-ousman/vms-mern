import api from './api';

export const getVisits = (params) => api.get('/visits', { params });
export const getVisit = (id) => api.get(`/visits/${id}`);
export const checkIn = (data) => api.post('/visits', data);
export const checkOut = (id) => api.patch(`/visits/${id}/checkout`);
export const updateVisit = (id, data) => api.put(`/visits/${id}`, data);
export const deleteVisit = (id) => api.delete(`/visits/${id}`);