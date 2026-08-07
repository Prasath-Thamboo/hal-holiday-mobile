import { API_URL } from './config';
import type {
  AuthTokens,
  AuthUser,
  NearbyPlace,
  NearbyQuery,
  PaginatedResult,
  Place,
  PlaceType,
} from './types';
import { ApiError } from './types';

async function request<T>(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers: extraHeaders, ...rest } = init;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extraHeaders as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...rest, headers });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(body.message) ? body.message.join(', ') : (body.message ?? res.statusText);
    throw new ApiError(res.status, msg);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function buildQuery(params: Record<string, unknown>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) v.forEach((item) => q.append(k, String(item)));
    else q.set(k, String(v));
  }
  return q.toString();
}

// ── Places ────────────────────────────────────────────────────────────────────

export const placesApi = {
  list: (params?: { page?: number; limit?: number; types?: PlaceType[] }) =>
    request<PaginatedResult<Place>>(`/places?${buildQuery({ published: true, ...params })}`),

  nearby: (query: NearbyQuery) =>
    request<NearbyPlace[]>(`/places/nearby?${buildQuery(query as unknown as Record<string, unknown>)}`),

  bySlug: (slug: string) => request<Place>(`/places/slug/${encodeURIComponent(slug)}`),
};

// ── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (email: string, password: string) =>
    request<AuthTokens>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthTokens>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  refresh: (refresh_token: string) =>
    request<AuthTokens>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token }),
    }),

  logout: (refresh_token: string) =>
    request<void>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refresh_token }),
    }),

  me: (token: string) => request<AuthUser>('/auth/me', { token }),
};
