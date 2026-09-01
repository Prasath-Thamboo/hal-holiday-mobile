export type PlaceType = 'restaurant' | 'mosque' | 'activity';

export type UserRole = 'admin' | 'user';

export interface Place {
  id: string;
  type: PlaceType;
  name: string;
  slug: string;
  description: string | null;
  address: string;
  arrondissement: number;
  city: string;
  halal_level: number | null;
  serves_alcohol: boolean;
  prayer_room: boolean;
  published: boolean;
  created_at: string;
  latitude?: number;
  longitude?: number;
}

export interface NearbyPlace extends Place {
  latitude: number;
  longitude: number;
  distance_m: string;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface NotificationPreferences {
  promos: boolean;
  planning_reminders: boolean;
  prayer_times: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  phoneNumber: string | null;
  language: string;
  halalStrictnessPreference: number | null;
  notificationPreferences: NotificationPreferences;
  acceptedTermsAt: string | null;
  acceptedPrivacyPolicyAt: string | null;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface UpdatePreferencesPayload {
  language?: string;
  halalStrictnessPreference?: number;
  notificationPreferences?: Partial<NotificationPreferences>;
}

export interface NearbyQuery {
  lat: number;
  lng: number;
  radius?: number;
  types?: PlaceType[];
  minHalal?: number;
  noAlcohol?: boolean;
  search?: string;
}

export interface CreatePlaceInput {
  type: PlaceType;
  name: string;
  slug: string;
  description?: string;
  address: string;
  arrondissement: number;
  city?: string;
  latitude: number;
  longitude: number;
  halal_level?: number;
  serves_alcohol?: boolean;
  prayer_room?: boolean;
  published?: boolean;
}

export interface PlaceStats {
  total: number;
  published: number;
  drafts: number;
  byType: { restaurant: number; mosque: number; activity: number };
}

export interface AdminUserAccount {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  created_at: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
