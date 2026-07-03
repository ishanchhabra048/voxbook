let cachedAccessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';

export function setAccessToken(token: string) {
  cachedAccessToken = token;
  if (typeof window !== 'undefined') {
    localStorage.setItem('accessToken', token);
    // Also save in a document cookie for SSR compatibility
    document.cookie = `accessToken=${token}; path=/; max-age=3600; SameSite=Strict`;
  }
}

export function getAccessToken() {
  if (typeof window !== 'undefined' && !cachedAccessToken) {
    cachedAccessToken = localStorage.getItem('accessToken') || '';
  }
  return cachedAccessToken;
}

export function clearAccessToken() {
  cachedAccessToken = '';
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict';
  }
}

export async function apiFetch(url: string, options: RequestInit = {}): Promise<any> {
  const headers = new Headers(options.headers || {});
  const token = getAccessToken();

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const mergedOptions = {
    ...options,
    headers,
  };

  const response = await fetch(url, mergedOptions);

  // If unauthorized (401), attempt to perform automatic refresh
  if (response.status === 401 && url !== '/api/auth/refresh' && url !== '/api/auth/login') {
    try {
      const refreshResponse = await fetch('/api/auth/refresh', { method: 'POST' });
      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        setAccessToken(refreshData.accessToken);

        // Re-construct the request with new headers
        const retryHeaders = new Headers(options.headers || {});
        retryHeaders.set('Authorization', `Bearer ${refreshData.accessToken}`);
        
        const retryResponse = await fetch(url, {
          ...options,
          headers: retryHeaders,
        });

        if (!retryResponse.ok) {
          const errData = await retryResponse.json().catch(() => ({}));
          throw new Error(errData.error || 'Retry request failed');
        }

        return retryResponse.json();
      } else {
        // Refresh token is invalid/expired: log user out and redirect
        clearAccessToken();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        throw new Error('Session expired. Please log in again.');
      }
    } catch (refreshErr: any) {
      console.error('Auto-refresh interceptor failure:', refreshErr);
      throw refreshErr;
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${response.status}`);
  }

  return response.json();
}
