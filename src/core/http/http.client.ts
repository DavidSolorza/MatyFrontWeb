import { dataBus } from '../bus/data-bus.service';
import { API_BASE_URL } from '../config/api.config';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error: { code: string; message: string } | null;
}

function buildHeaders(extra?: Record<string, string>): HeadersInit {
  return { 'x-app-role': 'CUIDADORA', ...extra };
}

async function rawFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isFormData = init.body instanceof FormData;
  const headers = buildHeaders(
    isFormData ? undefined : { 'Content-Type': 'application/json' },
  );

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success) {
    throw new Error(payload.error?.message ?? 'Error de comunicación con el servidor');
  }
  return payload.data;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  if (method === 'GET') {
    const cached = dataBus.get<T>(path);
    if (cached !== null) {
      void dataBus.dedupe(path, () => rawFetch<T>(path, init)).catch(() => undefined);
      return cached;
    }
    return dataBus.dedupe(path, () => rawFetch<T>(path, init));
  }

  const result = await rawFetch<T>(path, init);
  dataBus.invalidate();
  return result;
}

export async function apiFetchBlobUrl(path: string): Promise<string> {
  const cached = dataBus.get<string>(`blob:${path}`);
  if (cached) return cached;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: buildHeaders(),
  });
  if (!response.ok) {
    throw new Error('No se pudo descargar la imagen protegida.');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  dataBus.set(`blob:${path}`, url);
  return url;
}
