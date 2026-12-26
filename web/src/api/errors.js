/** How long to wait before giving up. A sleeping free server can take about a minute. */
export const REQUEST_TIMEOUT_MS = 70000;

/** Accepts common mistakes in the configured address: no scheme, trailing "/" or "/api". */
export function normalizeApiUrl(value) {
  let url = value.trim().replace(/\/+$/, '').replace(/\/api$/, '');
  if (!/^https?:\/\//i.test(url)) {
    const local = /^(localhost|127\.|10\.|192\.168\.)/.test(url);
    url = `${local ? 'http' : 'https'}://${url}`;
  }
  return url;
}

const STATUS_REASONS = {
  400: 'some of the details were not accepted.',
  401: 'your session has expired. Please log in again.',
  403: 'you do not have permission to do that.',
  404: 'the server address or item was not found.',
  405: 'the app is pointing at the wrong server address.',
  409: 'it conflicts with something that already exists.',
  413: 'the upload is too large.',
  429: 'too many attempts. Wait a few minutes and try again.',
  502: 'the server is starting up or unavailable. Try again in a minute.',
  503: 'the server is temporarily unavailable. Try again in a minute.',
  504: 'the server took too long to respond. Try again.',
};

/** Prefers the server's own explanation and always says which action failed. */
export function errorMessage(action, status, serverMessage) {
  if (serverMessage) return serverMessage;
  const reason =
    STATUS_REASONS[status] ||
    (status >= 500 ? 'the server ran into a problem. Try again shortly.' : 'the server sent an unexpected reply.');
  return `Could not ${action}: ${reason} (error ${status})`;
}
