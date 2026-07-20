import { api } from './client'

export const authApi = {
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
  preferences: () => api.get('/auth/me/preferences'),
  updatePreferences: (data) => api.patch('/auth/me/preferences', data),
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  applyToHost: (data) => api.post('/host/applications', data),
  hostApplications: () => api.get('/host/applications'),
}
