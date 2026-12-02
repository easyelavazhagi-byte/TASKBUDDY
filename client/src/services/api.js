const TOKEN_KEY = 'taskbuddy_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
};

export const tasksApi = {
  list: () => request('/api/tasks'),
  create: (payload) =>
    request('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggle: (id) => request(`/api/tasks/${id}/toggle`, { method: 'PATCH' }),
  remove: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
  clearCompleted: () => request('/api/tasks/completed', { method: 'DELETE' }),
};
