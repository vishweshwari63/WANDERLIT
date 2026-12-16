import axios from 'axios';

export const BACKEND_ORIGIN =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

let cachedCsrfToken = null;

function readXsrfCookie() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const api = axios.create({
  baseURL: `${BACKEND_ORIGIN}/api`,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function ensureCsrfToken() {
  const fromCookie = readXsrfCookie();
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }
  const res = await api.get('/auth/csrf');
  cachedCsrfToken = res.data?.token || readXsrfCookie();
  return cachedCsrfToken;
}

export function clearCachedCsrfToken() {
  cachedCsrfToken = null;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const isStateChanging = ['post', 'put', 'patch', 'delete'].includes(method);
  if (isStateChanging) {
    const token = readXsrfCookie() || cachedCsrfToken || (await ensureCsrfToken());
    if (token) {
      config.headers = config.headers || {};
      config.headers['X-XSRF-TOKEN'] = token;
    }
  }
  return config;
});

export default api;
