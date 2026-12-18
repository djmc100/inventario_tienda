const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const NETWORK_ERROR_MESSAGE =
  'No se pudo conectar con el servidor. Comprueba que el backend esté en marcha e inténtalo de nuevo.';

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

  const fallback =
    status >= 500
      ? 'El servidor tuvo un problema. Inténtalo de nuevo más tarde.'
      : `No se pudo completar la operación (código ${status}).`;
  return new ApiError(fallback, status, null);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  // Solo las peticiones con cuerpo declaran JSON (evita preflight innecesario en GET/DELETE).
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    // fetch solo lanza si no hay conexión con el servidor (backend apagado, red caída...).
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0, null);
  }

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
