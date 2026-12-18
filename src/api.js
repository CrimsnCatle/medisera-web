// Medisera API klientas.
// Access žetonas laikomas tik atmintyje (kintamajame), ne localStorage: taip XSS skriptas
// negali jo rasti naršyklės saugykloje, o perkrovus puslapį naujas gaunamas per /api/auth/refresh.
// Refresh žetonas – httpOnly slapuke, jį siunčia pati naršyklė (credentials: 'include').

import { translate } from './messages';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let accessToken = null;
let refreshPromise = null;
let onSessionChange = () => {};

export const setSessionListener = (fn) => { onSessionChange = fn; };
export const getAccessToken = () => accessToken;

export class ApiError extends Error {
  constructor(status, body) {
    super(translate(body?.message) || `Užklausa nepavyko (${status})`);
    this.status = status;
    this.errors = (body?.errors || []).map((e) => ({ ...e, message: translate(e.message) }));
  }
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function parse(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Vienu metu vykdomas tik vienas refresh. Svarbu, nes serveris kiekvieną kartą išduoda naują
// refresh žetoną, o seno pakartotinį panaudojimą laiko vagyste ir atšaukia sesiją.
export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await send('/api/auth/refresh', { method: 'POST', auth: false });
      const data = await parse(res);
      if (!res.ok) {
        accessToken = null;
        onSessionChange(null);
        return null;
      }
      accessToken = data.accessToken;
      onSessionChange(data.user);
      return data.user;
    })().finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export function setSession(data) {
  accessToken = data?.accessToken ?? null;
  onSessionChange(data?.user ?? null);
}

// Pagrindinė funkcija. Jei access žetonas pasibaigęs (401), vieną kartą bandoma jį atnaujinti
// ir užklausa pakartojama – naudotojui nereikia jungtis iš naujo kas 15 minučių.
export async function api(path, options = {}) {
  let res;
  try {
    res = await send(path, options);
  } catch {
    throw new ApiError(0, { message: 'Failed to fetch' });
  }
  if (res.status === 401 && options.auth !== false && accessToken) {
    const user = await refreshSession();
    if (user) res = await send(path, options);
  }
  const data = await parse(res);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const http = {
  get: (path) => api(path),
  post: (path, body) => api(path, { method: 'POST', body }),
  put: (path, body) => api(path, { method: 'PUT', body }),
  del: (path) => api(path, { method: 'DELETE' }),
};

// Užklausos eilutė iš objekto, praleidžiant tuščias reikšmes
export function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}
