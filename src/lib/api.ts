import { API_URL } from './config';
import type {
  AdminUserAccount,
  AuthTokens,
  AuthUser,
  CreatePlaceInput,
  CreatePromotionInput,
  CreateTripInput,
  CreateTripItemInput,
  NearbyPlace,
  NearbyQuery,
  PaginatedPromotions,
  PaginatedResult,
  Place,
  PlaceCategory,
  PlaceStats,
  PlaceType,
  Promotion,
  Trip,
  TripDetail,
  TripItem,
  TripSummary,
  UpdatePreferencesPayload,
  UpdateTripItemInput,
  UserRole,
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
  list: (params?: {
    page?: number;
    limit?: number;
    types?: PlaceType[];
    categories?: PlaceCategory[];
    search?: string;
  }) => request<PaginatedResult<Place>>(`/places?${buildQuery({ published: true, ...params })}`),

  nearby: (query: NearbyQuery) =>
    request<NearbyPlace[]>(`/places/nearby?${buildQuery(query as unknown as Record<string, unknown>)}`),

  bySlug: (slug: string) => request<Place>(`/places/slug/${encodeURIComponent(slug)}`),
};

// ── Promotions ───────────────────────────────────────────────────────────────

export const promotionsApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    arrondissement?: number;
    type?: PlaceType;
  }) => request<PaginatedPromotions>(`/promotions?${buildQuery(params ?? {})}`),

  get: (id: string) => request<Promotion>(`/promotions/${id}`),

  adminList: (token: string, params?: { page?: number; limit?: number }) =>
    request<PaginatedPromotions>(`/promotions/admin/list?${buildQuery(params ?? {})}`, {
      token,
    }),

  create: (dto: CreatePromotionInput, token: string) =>
    request<Promotion>('/promotions', { method: 'POST', token, body: JSON.stringify(dto) }),

  update: (id: string, dto: Partial<CreatePromotionInput>, token: string) =>
    request<Promotion>(`/promotions/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(dto),
    }),

  remove: (id: string, token: string) =>
    request<void>(`/promotions/${id}`, { method: 'DELETE', token }),

  toggleActive: (id: string, token: string) =>
    request<Promotion>(`/promotions/${id}/toggle-active`, { method: 'PATCH', token }),
};

// ── Trips (planning) ─────────────────────────────────────────────────────────

export const tripsApi = {
  list: (token: string) => request<TripSummary[]>('/trips', { token }),

  get: (id: string, token: string) => request<TripDetail>(`/trips/${id}`, { token }),

  create: (data: CreateTripInput, token: string) =>
    request<Trip>('/trips', { method: 'POST', token, body: JSON.stringify(data) }),

  update: (id: string, data: Partial<CreateTripInput>, token: string) =>
    request<Trip>(`/trips/${id}`, { method: 'PATCH', token, body: JSON.stringify(data) }),

  remove: (id: string, token: string) =>
    request<void>(`/trips/${id}`, { method: 'DELETE', token }),

  addItem: (tripId: string, data: CreateTripItemInput, token: string) =>
    request<TripItem>(`/trips/${tripId}/items`, {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    }),

  updateItem: (
    tripId: string,
    itemId: string,
    data: UpdateTripItemInput,
    token: string,
  ) =>
    request<TripItem>(`/trips/${tripId}/items/${itemId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(data),
    }),

  removeItem: (tripId: string, itemId: string, token: string) =>
    request<void>(`/trips/${tripId}/items/${itemId}`, { method: 'DELETE', token }),
};

// ── Favorites ─────────────────────────────────────────────────────────────────

export const favoritesApi = {
  list: (token: string) => request<Place[]>('/favorites', { token }),

  ids: (token: string) => request<string[]>('/favorites/ids', { token }),

  add: (placeId: string, token: string) =>
    request<void>(`/favorites/${placeId}`, { method: 'POST', token }),

  remove: (placeId: string, token: string) =>
    request<void>(`/favorites/${placeId}`, { method: 'DELETE', token }),
};

// ── Admin: places ────────────────────────────────────────────────────────────

export const adminPlacesApi = {
  list: (params?: { page?: number; limit?: number; types?: PlaceType[]; search?: string }) =>
    request<PaginatedResult<Place>>(`/places?${buildQuery(params ?? {})}`),

  get: (id: string) => request<Place>(`/places/${id}`),

  stats: (token: string) => request<PlaceStats>('/places/stats', { token }),

  create: (dto: CreatePlaceInput, token: string) =>
    request<Place>('/places', { method: 'POST', token, body: JSON.stringify(dto) }),

  update: (id: string, dto: Partial<CreatePlaceInput>, token: string) =>
    request<Place>(`/places/${id}`, { method: 'PATCH', token, body: JSON.stringify(dto) }),

  remove: (id: string, token: string) =>
    request<void>(`/places/${id}`, { method: 'DELETE', token }),
};

// ── Admin: users ─────────────────────────────────────────────────────────────

export const usersApi = {
  list: (token: string) => request<AdminUserAccount[]>('/users', { token }),

  create: (dto: { email: string; password: string; role?: UserRole }, token: string) =>
    request<AdminUserAccount>('/users', { method: 'POST', token, body: JSON.stringify(dto) }),

  updateRole: (id: string, role: UserRole, token: string) =>
    request<AdminUserAccount>(`/users/${id}/role`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ role }),
    }),

  updateStatus: (id: string, isActive: boolean, token: string) =>
    request<AdminUserAccount>(`/users/${id}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ isActive }),
    }),
};

// ── Compte (utilisateur connecté) ──────────────────────────────────────────────

export const usersMeApi = {
  updateEmail: (newEmail: string, password: string, token: string) =>
    request<AuthUser>('/users/me/email', {
      method: 'PATCH',
      token,
      body: JSON.stringify({ newEmail, password }),
    }),

  updatePassword: (currentPassword: string, newPassword: string, token: string) =>
    request<void>('/users/me/password', {
      method: 'PATCH',
      token,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  updatePhone: (phoneNumber: string | null, token: string) =>
    request<AuthUser>('/users/me/phone', {
      method: 'PATCH',
      token,
      body: JSON.stringify({ phoneNumber }),
    }),

  updatePreferences: (data: UpdatePreferencesPayload, token: string) =>
    request<AuthUser>('/users/me/preferences', {
      method: 'PATCH',
      token,
      body: JSON.stringify(data),
    }),

  exportData: (token: string) => request<Record<string, unknown>>('/users/me/export', { token }),

  deleteAccount: (password: string, token: string) =>
    request<void>('/users/me', {
      method: 'DELETE',
      token,
      body: JSON.stringify({ password }),
    }),
};

// ── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (email: string, password: string, acceptedTerms: boolean) =>
    request<AuthTokens>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, acceptedTerms }),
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
