const TOKEN_STORAGE_KEY = 'jwt';
const LOGOUT_REASON_KEY = 'auth_logout_reason';
const SESSION_EXPIRED_REASON = 'expired';

let authRedirectInProgress = false;

// Simple auth utility
export function setToken(token) {
  authRedirectInProgress = false;
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function consumeLogoutReason() {
  const reason = sessionStorage.getItem(LOGOUT_REASON_KEY);
  if (reason) {
    sessionStorage.removeItem(LOGOUT_REASON_KEY);
  }
  return reason;
}

export function handleUnauthorizedSession(reason = SESSION_EXPIRED_REASON) {
  if (authRedirectInProgress) return;

  authRedirectInProgress = true;
  clearToken();
  sessionStorage.setItem(LOGOUT_REASON_KEY, reason);
  window.location.hash = '/login';
}

function getHeaderValue(headers, name) {
  if (!headers) return '';

  if (headers instanceof Headers) {
    return headers.get(name) || '';
  }

  if (Array.isArray(headers)) {
    const match = headers.find(([key]) => String(key).toLowerCase() === name.toLowerCase());
    return match?.[1] || '';
  }

  if (typeof headers === 'object') {
    for (const [key, value] of Object.entries(headers)) {
      if (String(key).toLowerCase() === name.toLowerCase()) {
        return value || '';
      }
    }
  }

  return '';
}

function hasAuthorizationHeader(input, init) {
  const initHeader = getHeaderValue(init?.headers, 'Authorization');
  if (initHeader) {
    return /^Bearer\s+/i.test(String(initHeader));
  }

  if (typeof Request !== 'undefined' && input instanceof Request) {
    const requestHeader = getHeaderValue(input.headers, 'Authorization');
    return /^Bearer\s+/i.test(String(requestHeader));
  }

  return false;
}

export function setupAuthFetchInterceptor() {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
    return () => {};
  }

  if (window.__authFetchInterceptorInstalled) {
    return () => {};
  }

  const originalFetch = window.fetch.bind(window);

  const patchedFetch = async (input, init) => {
    const response = await originalFetch(input, init);

    if (response.status === 401 && hasAuthorizationHeader(input, init)) {
      handleUnauthorizedSession();
    }

    return response;
  };

  window.fetch = patchedFetch;
  window.__authFetchInterceptorInstalled = true;

  return () => {
    if (window.fetch === patchedFetch) {
      window.fetch = originalFetch;
    }
    delete window.__authFetchInterceptorInstalled;
  };
}
