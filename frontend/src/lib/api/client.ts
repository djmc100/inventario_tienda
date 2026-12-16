const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

/** Error de la API: conserva el diccionario de errores por campo que devuelve DRF. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]> | null;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string[]> | null,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function buildApiError(status: number, body: unknown): ApiError {
  if (body !== null && typeof body === 'object') {
    const record = body as Record<string, unknown>;

    if (typeof record.detail === 'string') {
      return new ApiError(record.detail, status, null);
    }

    const fieldErrors: Record<string, string[]> = {};
    for (const [field, value] of Object.entries(record)) {
      if (
        Array.isArray(value) &&
        value.every((item) => typeof item === 'string')
      ) {
        fieldErrors[field] = value;
      }
    }

    const entries = Object.entries(fieldErrors);
    if (entries.length > 0) {
      const message = entries
        .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
        .join(' | ');
      return new ApiError(message, status, fieldErrors);
    }
  }

  return new ApiError(`Error ${status}`, status, null);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody: unknown = await response.json().catch(() => null);
    throw buildApiError(response.status, errorBody);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  delete: (path: string) =>
    request<void>(path, { method: 'DELETE' }),
};
