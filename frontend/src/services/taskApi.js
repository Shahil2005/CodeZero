import api from './api';

export const getProjectTasks = (projectId, params) =>
  api.get(`/projects/${projectId}/tasks`, { params });
export const createTask = (projectId, payload) =>
  api.post(`/projects/${projectId}/tasks`, payload);
export const getTask = (id) => api.get(`/tasks/${id}`);
export const updateTask = (id, payload) => api.put(`/tasks/${id}`, payload);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
