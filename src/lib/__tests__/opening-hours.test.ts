/// <reference types="jest" />
import type { OpeningHours } from '@/lib/types';
import {
  formatSlots,
  isOpenAt,
  todaySummary,
  weekDayKey,
  weekRows,
} from '@/lib/opening-hours';

// 2026-01-05 est un lundi ; 2026-01-11 un dimanche.
const MON = (h: number, m = 0) => new Date(2026, 0, 5, h, m);
const SUN = (h: number, m = 0) => new Date(2026, 0, 11, h, m);

describe('weekDayKey', () => {
  it('mappe getDay() sur la clé mon..sun', () => {
    expect(weekDayKey(MON(10))).toBe('mon');
    expect(weekDayKey(SUN(10))).toBe('sun');
  });
});

describe('isOpenAt', () => {
  const hours: OpeningHours = {
    mon: [
      { open: '12:00', close: '14:30' },
      { open: '19:00', close: '22:30' },
    ],
  };

  it('vrai dans un créneau, faux dans le trou / après fermeture', () => {
    expect(isOpenAt(hours, MON(13))).toBe(true);
    expect(isOpenAt(hours, MON(16))).toBe(false);
    expect(isOpenAt(hours, MON(23))).toBe(false);
  });

  it('faux un jour sans créneau', () => {
    expect(isOpenAt(hours, SUN(13))).toBe(false);
  });

  it('faux pour des horaires null / undefined', () => {
    expect(isOpenAt(null, MON(13))).toBe(false);
    expect(isOpenAt(undefined, MON(13))).toBe(false);
  });

  it('gère un créneau qui passe minuit (close <= open)', () => {
    const overnight: OpeningHours = { mon: [{ open: '19:00', close: '02:00' }] };
    expect(isOpenAt(overnight, MON(23, 30))).toBe(true);
    expect(isOpenAt(overnight, MON(1))).toBe(true);
    expect(isOpenAt(overnight, MON(12))).toBe(false);
  });

  it('une exception fermée écrase la semaine type', () => {
    const withException: OpeningHours = {
      ...hours,
      exceptions: [{ date: '2026-01-05', closed: true }],
    };
    expect(isOpenAt(withException, MON(13))).toBe(false);
  });

  it('une exception peut fournir des créneaux de remplacement', () => {
    const withException: OpeningHours = {
      ...hours,
      exceptions: [
        { date: '2026-01-05', closed: false, slots: [{ open: '08:00', close: '10:00' }] },
      ],
    };
    expect(isOpenAt(withException, MON(9))).toBe(true);
    expect(isOpenAt(withException, MON(13))).toBe(false);
  });
});

describe('formatSlots', () => {
  it('rend "Fermé" pour une liste vide ou absente', () => {
    expect(formatSlots([])).toBe('Fermé');
    expect(formatSlots(undefined)).toBe('Fermé');
  });

  it('joint les créneaux avec un tiret', () => {
    expect(formatSlots([{ open: '09:00', close: '18:00' }])).toBe('09:00–18:00');
    expect(
      formatSlots([
        { open: '12:00', close: '14:30' },
        { open: '19:00', close: '22:30' },
      ]),
    ).toBe('12:00–14:30, 19:00–22:30');
  });
});

describe('weekRows', () => {
  it('renvoie 7 lignes de lundi à dimanche et marque aujourd\'hui', () => {
    const rows = weekRows({ mon: [{ open: '09:00', close: '18:00' }] }, MON(10));
    expect(rows.map((r) => r.day)).toEqual([
      'mon',
      'tue',
      'wed',
      'thu',
      'fri',
      'sat',
      'sun',
    ]);
    expect(rows.find((r) => r.isToday)?.day).toBe('mon');
    expect(rows[0].slots).toHaveLength(1);
  });
});

describe('todaySummary', () => {
  const hours: OpeningHours = { mon: [{ open: '12:00', close: '14:30' }] };

  it('annonce l\'heure de fermeture quand c\'est ouvert', () => {
    expect(todaySummary(hours, MON(13))).toBe('Ouvert · ferme à 14:30');
  });

  it('annonce la prochaine ouverture avant l\'ouverture', () => {
    expect(todaySummary(hours, MON(9))).toBe('Fermé · ouvre à 12:00');
  });

  it('annonce un jour entièrement fermé', () => {
    expect(todaySummary(hours, SUN(13))).toBe("Fermé aujourd'hui");
  });

  it('annonce des horaires manquants', () => {
    expect(todaySummary(null, MON(13))).toBe('Horaires non renseignés');
  });
});
