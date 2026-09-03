import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import {
  DEFAULT_LOCALE,
  dictionaries,
  LOCALES,
  type Locale,
} from './dictionaries';

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function isLocale(v: string | null | undefined): v is Locale {
  return !!v && (LOCALES as readonly string[]).includes(v);
}

function translate(
  locale: Locale,
  key: string,
  params?: Record<string, string | number>,
): string {
  const [section, name] = key.split('.');
  const value =
    dictionaries[locale]?.[section]?.[name] ??
    dictionaries[DEFAULT_LOCALE]?.[section]?.[name] ??
    key;
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (_, p: string) =>
    p in params ? String(params[p]) : `{${p}}`,
  );
}

/**
 * Langue = choix local explicite (bascule immédiate) sinon langue du profil
 * connecté, sinon FR. Pas de persistance locale : la préférence est déjà
 * enregistrée côté serveur via `PATCH /users/me/preferences`.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [override, setOverride] = useState<Locale | null>(null);

  const locale: Locale = override ?? (isLocale(user?.language) ? user.language : DEFAULT_LOCALE);

  const setLocale = useCallback((next: Locale) => setOverride(next), []);

  const value = useMemo<I18nValue>(
    () => ({ locale, setLocale, t: (key, params) => translate(locale, key, params) }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
