import api from './api';

export const getComments = (taskId) => api.get(`/tasks/${taskId}/comments`);
export const addComment = (taskId, payload) => api.post(`/tasks/${taskId}/comments`, payload);
export const updateComment = (id, payload) => api.put(`/comments/${id}`, payload);
export const deleteComment = (id) => api.delete(`/comments/${id}`);
