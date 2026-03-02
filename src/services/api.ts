import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) =>
    api.post('/auth/register', data),
  me: () =>
    api.get('/auth/me'),
};

// Projects
export const projectsAPI = {
  list: (params?: any) =>
    api.get('/projects', { params }),
  get: (id: number) =>
    api.get(`/projects/${id}`),
  create: (data: any) =>
    api.post('/projects', data),
  update: (id: number, data: any) =>
    api.put(`/projects/${id}`, data),
  delete: (id: number) =>
    api.delete(`/projects/${id}`),
  stats: () =>
    api.get('/projects/stats'),
  timeline: (id: number) =>
    api.get(`/projects/${id}/timeline`),
};

// Units
export const unitsAPI = {
  list: (params?: any) =>
    api.get('/units', { params }),
  get: (id: number) =>
    api.get(`/units/${id}`),
  create: (data: any) =>
    api.post('/units', data),
  update: (id: number, data: any) =>
    api.put(`/units/${id}`, data),
  delete: (id: number) =>
    api.delete(`/units/${id}`),
};

// Clients
export const clientsAPI = {
  list: (params?: any) =>
    api.get('/clients', { params }),
  get: (id: number) =>
    api.get(`/clients/${id}`),
  create: (data: any) =>
    api.post('/clients', data),
  update: (id: number, data: any) =>
    api.put(`/clients/${id}`, data),
  delete: (id: number) =>
    api.delete(`/clients/${id}`),
};

// Contactos
export const contactosAPI = {
  list: (params?: any) =>
    api.get('/contactos', { params }),
  get: (id: number) =>
    api.get(`/contactos/${id}`),
  create: (data: any) =>
    api.post('/contactos', data),
  update: (id: number, data: any) =>
    api.put(`/contactos/${id}`, data),
  delete: (id: number) =>
    api.delete(`/contactos/${id}`),
  stats: () =>
    api.get('/contactos/stats'),
};

// Contracts
export const contractsAPI = {
  list: (params?: any) =>
    api.get('/contracts', { params }),
  get: (id: number) =>
    api.get(`/contracts/${id}`),
  create: (data: any) =>
    api.post('/contracts', data),
  update: (id: number, data: any) =>
    api.put(`/contracts/${id}`, data),
  delete: (id: number) =>
    api.delete(`/contracts/${id}`),
};

// Payments
export const paymentsAPI = {
  list: (params?: any) =>
    api.get('/payments', { params }),
  get: (id: number) =>
    api.get(`/payments/${id}`),
  create: (data: any) =>
    api.post('/payments', data),
  update: (id: number, data: any) =>
    api.put(`/payments/${id}`, data),
  overdue: () =>
    api.get('/payments/overdue'),
  generate: (contractId: number) =>
    api.post(`/payments/generate/${contractId}`),
  calculateAdjustment: (id: number) =>
    api.get(`/payments/calculate-adjustment/${id}`),
  recalculateCAC: (projectId?: number) =>
    api.post('/payments/recalculate-cac', null, { params: projectId ? { project_id: projectId } : undefined }),
  liquidacion: (id: number) =>
    api.get(`/payments/${id}/liquidacion`),
};

// Documents
export const documentsAPI = {
  list: (entityType: string, entityId: number) =>
    api.get(`/documents/${entityType}/${entityId}`),
  upload: (file: File, entityType: string, entityId: number, documentType: string, description?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('entity_type', entityType);
    formData.append('entity_id', entityId.toString());
    formData.append('document_type', documentType);
    if (description) {
      formData.append('description', description);
    }
    return api.post('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  delete: (id: number) =>
    api.delete(`/documents/${id}`),
};

// AI (Grok)
export const aiAPI = {
  status: () =>
    api.get('/ai/status'),
  analyzeLead: (data: { name: string; email?: string; phone?: string; source?: string; project?: string; notes?: string }) =>
    api.post('/ai/analyze-lead', data),
  generateEmail: (data: { template_type: string; client_name: string; project_name: string; additional_context?: string }) =>
    api.post('/ai/generate-email', data),
  summarizeProject: (data: { name: string; status: string; progress: number; total_units: number; sold_units: number; reserved_units: number }) =>
    api.post('/ai/summarize-project', data),
  predictPaymentRisk: (payments: Array<{ number: number; due_date: string; paid_date?: string; amount: number }>) =>
    api.post('/ai/predict-payment-risk', { payments }),
  chat: (question: string, context?: string) =>
    api.post('/ai/chat', { question, context }),
  constructionReport: (stages: Array<{ name: string; progress: number; status: string }>) =>
    api.post('/ai/construction-report', { stages }),
};

// Providers
export const providersAPI = {
  list: (params?: { provider_type?: string; search?: string; is_active?: boolean }) =>
    api.get('/providers', { params }),
  get: (id: number) =>
    api.get(`/providers/${id}`),
  create: (data: any) =>
    api.post('/providers', data),
  update: (id: number, data: any) =>
    api.put(`/providers/${id}`, data),
  delete: (id: number) =>
    api.delete(`/providers/${id}`),
  types: () =>
    api.get('/providers/types'),
  stats: () =>
    api.get('/providers/stats'),
};

// Zonificacion
export const zonificacionAPI = {
  // Municipios
  listMunicipios: (provincia?: string) =>
    api.get('/zonificacion/municipios', { params: { provincia } }),
  getMunicipio: (id: number) =>
    api.get(`/zonificacion/municipios/${id}`),
  createMunicipio: (data: { nombre: string; provincia: string; codigo_postal?: string; tiene_api?: boolean; api_url?: string }) =>
    api.post('/zonificacion/municipios', data),
  updateMunicipio: (id: number, data: any) =>
    api.put(`/zonificacion/municipios/${id}`, data),
  deleteMunicipio: (id: number) =>
    api.delete(`/zonificacion/municipios/${id}`),

  // Zonificaciones
  list: (params?: { municipio_id?: number; activo?: boolean }) =>
    api.get('/zonificacion', { params }),
  get: (id: number) =>
    api.get(`/zonificacion/${id}`),
  create: (data: any) =>
    api.post('/zonificacion', data),
  update: (id: number, data: any) =>
    api.put(`/zonificacion/${id}`, data),
  delete: (id: number) =>
    api.delete(`/zonificacion/${id}`),

  // CABA API
  buscarCABA: (direccion: string) =>
    api.get('/zonificacion/caba/buscar', { params: { direccion } }),

  // Utils
  getProvincias: () =>
    api.get('/zonificacion/provincias'),

  // Init defaults
  initDefaults: () =>
    api.post('/zonificacion/init-defaults'),
};

// CAC Indices
export const cacAPI = {
  list: (year?: number) =>
    api.get('/cac-indices', { params: year ? { year } : undefined }),
  latest: () =>
    api.get('/cac-indices/latest'),
  create: (data: { period_year: number; period_month: number; index_value: number; published_date?: string }) =>
    api.post('/cac-indices', data),
  update: (id: number, data: { index_value?: number; published_date?: string }) =>
    api.put(`/cac-indices/${id}`, data),
  delete: (id: number) =>
    api.delete(`/cac-indices/${id}`),
};

// Notifications
export const notificationsAPI = {
  list: (params?: { is_read?: boolean; skip?: number; limit?: number }) =>
    api.get('/notifications', { params }),
  unreadCount: () =>
    api.get('/notifications/unread-count'),
  markAsRead: (id: number) =>
    api.put(`/notifications/${id}/read`),
  markAllAsRead: () =>
    api.put('/notifications/read-all'),
  generate: () =>
    api.post('/notifications/generate'),
};

// Analytics
export const analyticsAPI = {
  dashboard: () =>
    api.get('/analytics/dashboard'),
  financialHealth: (projectId: number) =>
    api.get('/analytics/financial-health', { params: { project_id: projectId } }),
};

// Certificates
export const certificatesAPI = {
  list: (params?: any) =>
    api.get('/certificates', { params }),
  get: (id: number) =>
    api.get(`/certificates/${id}`),
  create: (data: any) =>
    api.post('/certificates', data),
  update: (id: number, data: any) =>
    api.put(`/certificates/${id}`, data),
  delete: (id: number) =>
    api.delete(`/certificates/${id}`),
  stats: (params?: any) =>
    api.get('/certificates/stats', { params }),
};

// Work Logs
export const workLogsAPI = {
  list: (params?: any) =>
    api.get('/work-logs', { params }),
  get: (id: number) =>
    api.get(`/work-logs/${id}`),
  create: (data: any) =>
    api.post('/work-logs', data),
  update: (id: number, data: any) =>
    api.put(`/work-logs/${id}`, data),
  delete: (id: number) =>
    api.delete(`/work-logs/${id}`),
};

// Budget Items
export const budgetAPI = {
  list: (params?: any) =>
    api.get('/budget-items', { params }),
  get: (id: number) =>
    api.get(`/budget-items/${id}`),
  create: (data: any) =>
    api.post('/budget-items', data),
  update: (id: number, data: any) =>
    api.put(`/budget-items/${id}`, data),
  delete: (id: number) =>
    api.delete(`/budget-items/${id}`),
  summary: (projectId: number) =>
    api.get(`/budget-items/summary/${projectId}`),
};

// Deliveries
export const deliveriesAPI = {
  list: (params?: any) =>
    api.get('/deliveries', { params }),
  get: (id: number) =>
    api.get(`/deliveries/${id}`),
  create: (data: any) =>
    api.post('/deliveries', data),
  update: (id: number, data: any) =>
    api.put(`/deliveries/${id}`, data),
  delete: (id: number) =>
    api.delete(`/deliveries/${id}`),
  stats: (params?: any) =>
    api.get('/deliveries/stats', { params }),
};

// Claims
export const claimsAPI = {
  list: (params?: any) =>
    api.get('/claims', { params }),
  get: (id: number) =>
    api.get(`/claims/${id}`),
  create: (data: any) =>
    api.post('/claims', data),
  update: (id: number, data: any) =>
    api.put(`/claims/${id}`, data),
  delete: (id: number) =>
    api.delete(`/claims/${id}`),
  stats: (params?: any) =>
    api.get('/claims/stats', { params }),
};

// Stock / Acopios
export const stockAPI = {
  list: (params?: any) =>
    api.get('/stock', { params }),
  get: (id: number) =>
    api.get(`/stock/${id}`),
  create: (data: any) =>
    api.post('/stock', data),
  update: (id: number, data: any) =>
    api.put(`/stock/${id}`, data),
  delete: (id: number) =>
    api.delete(`/stock/${id}`),
  consume: (id: number, data: any) =>
    api.post(`/stock/${id}/consume`, data),
  consumptions: (id: number) =>
    api.get(`/stock/${id}/consumptions`),
  stats: (params?: any) =>
    api.get('/stock/stats', { params }),
  alerts: (params?: any) =>
    api.get('/stock/alerts', { params }),
};

export default api;
