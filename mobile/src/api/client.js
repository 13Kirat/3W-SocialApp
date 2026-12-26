import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

const TOKEN_KEY = 'token';
let token = null;

export async function loadToken() {
  token = await AsyncStorage.getItem(TOKEN_KEY);
  return token;
}

export async function saveToken(value) {
  token = value;
  if (value) await AsyncStorage.setItem(TOKEN_KEY, value);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

/** Turns the relative image path returned by the API into a full URL. */
export const assetUrl = path => `${API_URL}${path}`;

let onUnauthorized = () => {};
export const setUnauthorizedHandler = handler => {
  onUnauthorized = handler;
};

const toQuery = params =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      signal,
      body: body && !isForm ? JSON.stringify(body) : body,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    // An expired session on a protected call signs the user out.
    if (response.status === 401 && token) onUnauthorized();
    throw new Error(data?.message || 'Request failed');
  }
  return data;
}

export const api = {
  signup: body => request('/auth/signup', { method: 'POST', body }),
  login: body => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),

  getFeed: (params, signal) => request(`/posts?${toQuery(params)}`, { signal }),
  createPost: formData => request('/posts', { method: 'POST', body: formData }),
  deletePost: id => request(`/posts/${id}`, { method: 'DELETE' }),

  setLike: (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  getLikes: id => request(`/posts/${id}/likes`),
  getComments: (id, before) => request(`/posts/${id}/comments${before ? `?before=${before}` : ''}`),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),

  setFollow: (userId, follow) => request(`/users/${userId}/follow`, { method: follow ? 'PUT' : 'DELETE' }),
};
