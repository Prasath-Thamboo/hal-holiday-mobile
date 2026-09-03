import type { TripSlot } from './types';

export const SLOT_ORDER: Record<TripSlot, number> = {
  matin: 0,
  midi: 1,
  apres_midi: 2,
  soir: 3,
};

/** Clé i18n `planning.slot_*` pour chaque créneau. */
export const SLOT_I18N_KEY: Record<TripSlot, string> = {
  matin: 'planning.slot_matin',
  midi: 'planning.slot_midi',
  apres_midi: 'planning.slot_apres_midi',
  soir: 'planning.slot_soir',
};

export function dayCount(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.round((end - start) / 86_400_000) + 1;
}

export function formatDayLabel(date: string, locale = 'fr-FR'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  locale = 'fr-FR',
): string {
  const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  return `${fmt.format(new Date(`${startDate}T00:00:00Z`))} – ${fmt.format(
    new Date(`${endDate}T00:00:00Z`),
  )}`;
}

/** Ajoute `n` jours à une date `YYYY-MM-DD`. */
export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
