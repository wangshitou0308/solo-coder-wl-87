import { useAuthStore } from '@/store/auth';

const BASE_URL = '/api';

class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

const getToken = (): string | null => {
  return useAuthStore.getState().token;
};

const handleResponse = async (response: Response) => {
  const contentType = response.headers.get('content-type');
  let data: unknown;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401) {
      useAuthStore.getState().logout();
    }
    const message = typeof data === 'object' && data !== null && 'message' in data
      ? String((data as { message: unknown }).message)
      : `HTTP ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
};

const getHeaders = (extraHeaders?: Record<string, string>): HeadersInit => {
  const headers: Record<string, string> = {
    ...extraHeaders,
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

export const api = {
  get: async <T = unknown>(url: string, params?: Record<string, unknown>, headers?: Record<string, string>): Promise<T> => {
    let fullUrl = `${BASE_URL}${url}`;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
      const query = searchParams.toString();
      if (query) fullUrl += `?${query}`;
    }

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: getHeaders({ 'Content-Type': 'application/json', ...headers }),
    });

    return handleResponse(response) as Promise<T>;
  },

  post: async <T = unknown>(url: string, body?: unknown, headers?: Record<string, string>): Promise<T> => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'POST',
      headers: getHeaders({ 'Content-Type': 'application/json', ...headers }),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return handleResponse(response) as Promise<T>;
  },

  put: async <T = unknown>(url: string, body?: unknown, headers?: Record<string, string>): Promise<T> => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'PUT',
      headers: getHeaders({ 'Content-Type': 'application/json', ...headers }),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return handleResponse(response) as Promise<T>;
  },

  delete: async <T = unknown>(url: string, headers?: Record<string, string>): Promise<T> => {
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'DELETE',
      headers: getHeaders({ 'Content-Type': 'application/json', ...headers }),
    });

    return handleResponse(response) as Promise<T>;
  },
};

export const uploadFormData = async <T = unknown>(
  url: string,
  formData: FormData,
  onProgress?: (progress: number) => void
): Promise<T> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const token = getToken();

    xhr.open('POST', `${BASE_URL}${url}`);

    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      const contentType = xhr.getResponseHeader('content-type');
      let data: unknown;

      if (contentType && contentType.includes('application/json')) {
        data = JSON.parse(xhr.responseText);
      } else {
        data = xhr.responseText;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data as T);
      } else {
        const message = typeof data === 'object' && data !== null && 'message' in data
          ? String((data as { message: unknown }).message)
          : `HTTP ${xhr.status}`;
        reject(new ApiError(message, xhr.status, data));
      }
    };

    xhr.onerror = () => {
      reject(new ApiError('Network error', 0));
    };

    xhr.send(formData);
  });
};

export { ApiError };
