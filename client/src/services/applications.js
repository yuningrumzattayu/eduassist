import api from './api'

export const getApplications = (params) => api.get('/applications', { params }).then(response => response.data.data)
export const getApplication = (id) => api.get(`/applications/${id}`).then(response => response.data.data.application)
export const createApplication = (data) => api.post('/applications', data).then(response => response.data.data.application)
export const updateApplication = (id, data) => api.patch(`/applications/${id}`, data).then(response => response.data.data.application)
export const resubmitApplication = (id) => api.patch(`/applications/${id}/resubmit`).then(response => response.data.data.application)
export const verifyApplication = (id) => api.patch(`/applications/${id}/verify`).then(response => response.data.data.application)
export const reviseApplication = (id, verificationNotes) => api.patch(`/applications/${id}/revise`, { verificationNotes }).then(response => response.data.data.application)
export const getProfile = () => api.get('/students/me').then(response => response.data.data.student)
export const getStudents = () => api.get('/students').then(response => response.data.data.students)
export const getSummary = () => api.get('/dashboard/summary').then(response => response.data.data.summary)
