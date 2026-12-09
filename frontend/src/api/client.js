import axios from 'axios';

/**
 * Axios instance used by every real API call.
 * - Adds the admin JWT (stored by AuthContext) as a Bearer token.
 * - Converts failures into plain Error objects with a readable message + status.
 * - Emits "vsb:unauthorized" on 401 so AuthContext can log the admin out.
 */
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(localStorage.getItem('vsb_auth') || 'null');
    if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`;
  } catch { /* ignore corrupted storage */ }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if (status === 401 && !String(err.config?.url).includes('/auth/login')) {
      window.dispatchEvent(new Event('vsb:unauthorized'));
    }
    const message = err.response?.data?.message || (err.code === 'ECONNABORTED' ? 'The server took too long to respond' : err.message) || 'Something went wrong';
    return Promise.reject(Object.assign(new Error(message), { status, data: err.response?.data }));
  },
);

export default client;
