export class AdminApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AdminApiError';
  }
}

export const adminApiClient = {
  async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);

    // Always enforce JSON
    if (!headers.has('Content-Type') && options.method !== 'GET') {
      headers.set('Content-Type', 'application/json');
    }

    // Temporary development auth header
    if (import.meta.env.DEV) {
      if (!headers.has('x-keycloak-sub')) {
        headers.set('x-keycloak-sub', 'test-authz-admin');
      }
    }

    const response = await fetch(endpoint, {
      ...options,
      headers
    });

    let data;
    try {
      data = await response.json();
    } catch {
      // If it's not JSON, we still need to handle errors
      if (!response.ok) {
        throw new AdminApiError(`Network error: ${response.statusText}`, response.status);
      }
      return null as T;
    }

    if (!response.ok || (data && typeof data === 'object' && data.success === false)) {
      const message = data?.error?.message || data?.message || 'An unknown error occurred';
      throw new AdminApiError(message, response.status, data?.error?.details || data?.errors);
    }

    return data.data !== undefined ? data.data : data;
  },

  get<T>(endpoint: string, options?: RequestInit) {
    return this.fetch<T>(endpoint, { ...options, method: 'GET' });
  },

  post<T>(endpoint: string, body: unknown, options?: RequestInit) {
    return this.fetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put<T>(endpoint: string, body: unknown, options?: RequestInit) {
    return this.fetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }
};
