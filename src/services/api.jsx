
import axios from 'axios';
import { io } from 'socket.io-client';

export const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5001';

// Local development only. Production should use
// a secure login and session management flow.
export const getToken = () =>
  sessionStorage.getItem('mongopulse_token');

export function setToken(token) {
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  } else {
    sessionStorage.removeItem('mongopulse_token');
  }
}

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000
});

api.interceptors.request.use(config => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const serverApi = {
  list: () => api.get('/servers'),
  snapshot: () => api.get('/servers/snapshot'),
  add: data => api.post('/servers', data),
  update: (id, data) =>
    api.patch(`/servers/${encodeURIComponent(id)}`, data),
  remove: id =>
    api.delete(`/servers/${encodeURIComponent(id)}`),
  connect: id =>
    api.post(`/servers/${encodeURIComponent(id)}/connect`),
  disconnect: id =>
    api.post(`/servers/${encodeURIComponent(id)}/disconnect`)
};

const path = (...parts) =>
  parts.map(p => encodeURIComponent(p)).join('/');

export const explorerApi = {
  databases: id =>
    api.get(`/servers/${path(id)}/databases`),

  collections: (id, db) =>
    api.get(
      `/servers/${path(id)}/databases/${path(db)}/collections`
    ),

  documents: (id, db, col, page = 1, limit = 20) =>
    api.get(
      `/servers/${path(id)}/databases/${path(db)}` +
      `/collections/${path(col)}/documents`,
      { params: { page, limit } }
    ),

  document: (id, db, col, documentId) =>
    api.get(
      `/servers/${path(id)}/databases/${path(db)}` +
      `/collections/${path(col)}/documents/${path(documentId)}`
    ),

  indexes: (id, db, col) =>
    api.get(
      `/servers/${path(id)}/databases/${path(db)}` +
      `/collections/${path(col)}/indexes`
    ),

  stats: (id, db, col) =>
    api.get(
      `/servers/${path(id)}/databases/${path(db)}` +
      `/collections/${path(col)}/stats`
    ),

  history: serverId =>
    api.get('/history', {
      params: serverId ? { serverId } : {}
    })
};

export function createMonitoringSocket() {
  return io(API_URL, {
    auth: { token: getToken() },
    reconnection: true
  });
}



export const performanceApi = {
  latest: serverId =>
    api.get(
      `/monitoring/servers/${encodeURIComponent(serverId)}/latest`
    ),

  history: (serverId, limit = 120) =>
    api.get(
      `/monitoring/servers/${encodeURIComponent(serverId)}/history`,
      { params: { limit } }
    ),

  alerts: serverId =>
    api.get('/monitoring/alerts', {
      params: serverId ? { serverId } : {}
    }),

  acknowledge: id =>
    api.post(
      `/monitoring/alerts/${encodeURIComponent(id)}/acknowledge`
    )
};
