import api from './api';

export const getActivity = (taskId) => api.get(`/tasks/${taskId}/activity`);
