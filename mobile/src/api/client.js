import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL as CONFIGURED_URL } from '../config';
import { REQUEST_TIMEOUT_MS, errorMessage, normalizeApiUrl } from './errors';

const API_URL = normalizeApiUrl(CONFIGURED_URL);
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

async function request(action, path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  // One controller covers both the timeout and the caller cancelling.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel);

  let response;
  let data = null;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      signal: controller.signal,
      body: body && !isForm ? JSON.stringify(body) : body,
    });
    if (response.status !== 204) data = await response.json().catch(() => null);
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(
      timedOut
        ? `Could not ${action}: the server took too long. It may be waking up, so try again in a minute.`
        : `Could not ${action}: cannot reach the server. Check your internet connection and try again.`
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }

  if (!response.ok) {
    // An expired session on a protected call signs the user out.
    if (response.status === 401 && token) onUnauthorized();
    throw new Error(errorMessage(action, response.status, data?.message));
  }
  // A success reply that is not JSON means something other than the API answered.
  if (response.status !== 204 && data === null) {
    throw new Error(`Could not ${action}: the app is pointing at the wrong server address.`);
  }
  return data;
}

export const api = {
  signup: body => request('sign up', '/auth/signup', { method: 'POST', body }),
  login: body => request('log in', '/auth/login', { method: 'POST', body }),
  me: () => request('restore your session', '/auth/me'),

  getFeed: (params, signal) => request('load posts', `/posts?${toQuery(params)}`, { signal }),
  createPost: formData => request('publish your post', '/posts', { method: 'POST', body: formData }),
  deletePost: id => request('delete the post', `/posts/${id}`, { method: 'DELETE' }),

  setLike: (id, liked) => request('update your like', `/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  getLikes: id => request('load likes', `/posts/${id}/likes`),
  getComments: (id, before) => request('load comments', `/posts/${id}/comments${before ? `?before=${before}` : ''}`),
  addComment: (id, text) => request('add your comment', `/posts/${id}/comments`, { method: 'POST', body: { text } }),

  setFollow: (userId, follow) => request('update follow', `/users/${userId}/follow`, { method: follow ? 'PUT' : 'DELETE' }),
};
