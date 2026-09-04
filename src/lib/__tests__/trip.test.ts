/// <reference types="jest" />
import {
  addDays,
  dayCount,
  DEFAULT_ITEM_DURATION_MIN,
  findTimeConflicts,
  parseHhMm,
  reorder,
} from '@/lib/trip';

describe('dayCount', () => {
  it('compte les jours de façon inclusive', () => {
    expect(dayCount('2026-05-02', '2026-05-02')).toBe(1);
    expect(dayCount('2026-05-02', '2026-05-06')).toBe(5);
  });

  it('renvoie 0 pour une plage invalide', () => {
    expect(dayCount('2026-05-06', '2026-05-02')).toBe(0);
    expect(dayCount('pas-une-date', '2026-05-02')).toBe(0);
  });

  it('gère un passage de mois', () => {
    expect(dayCount('2026-01-30', '2026-02-02')).toBe(4);
  });
});

describe('addDays', () => {
  it('ajoute des jours en restant sur des dates UTC', () => {
    expect(addDays('2026-05-02', 1)).toBe('2026-05-03');
    expect(addDays('2026-05-02', 0)).toBe('2026-05-02');
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('parseHhMm', () => {
  it('convertit HH:MM en minutes depuis minuit', () => {
    expect(parseHhMm('00:00')).toBe(0);
    expect(parseHhMm('14:30')).toBe(870);
    expect(parseHhMm('23:59')).toBe(1439);
  });

  it('renvoie null pour une valeur absente ou mal formée', () => {
    expect(parseHhMm(null)).toBeNull();
    expect(parseHhMm(undefined)).toBeNull();
    expect(parseHhMm('')).toBeNull();
    expect(parseHhMm('24:00')).toBeNull();
    expect(parseHhMm('9:00')).toBeNull();
    expect(parseHhMm('midi')).toBeNull();
  });
});

describe('findTimeConflicts', () => {
  it('ne signale rien quand aucune heure n\'est renseignée', () => {
    const conflicts = findTimeConflicts([
      { id: 'a', time: null },
      { id: 'b', time: null },
    ]);
    expect(conflicts.size).toBe(0);
  });

  it('signale deux items dont les plages se chevauchent', () => {
    const conflicts = findTimeConflicts([
      { id: 'a', time: '10:00' },
      { id: 'b', time: '11:00' }, // 11:00 < 10:00 + 90 min → chevauchement
    ]);
    expect([...conflicts].sort()).toEqual(['a', 'b']);
  });

  it('ne signale pas deux items suffisamment espacés', () => {
    // 10:00 + 90 min = 11:30 : une entrée à 11:30 pile ne chevauche pas.
    expect(DEFAULT_ITEM_DURATION_MIN).toBe(90);
    const conflicts = findTimeConflicts([
      { id: 'a', time: '10:00' },
      { id: 'b', time: '11:30' },
    ]);
    expect(conflicts.size).toBe(0);
  });

  it('signale une heure identique', () => {
    const conflicts = findTimeConflicts([
      { id: 'a', time: '19:00' },
      { id: 'b', time: '19:00' },
    ]);
    expect(conflicts.has('a')).toBe(true);
    expect(conflicts.has('b')).toBe(true);
  });

  it('n\'implique que les items en conflit, pas les autres', () => {
    const conflicts = findTimeConflicts([
      { id: 'a', time: '09:00' },
      { id: 'b', time: '09:30' },
      { id: 'c', time: '15:00' },
      { id: 'd', time: null },
    ]);
    expect([...conflicts].sort()).toEqual(['a', 'b']);
  });
});

describe('reorder', () => {
  it('déplace un élément vers le bas', () => {
    expect(reorder(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('déplace un élément vers le haut', () => {
    expect(reorder(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('borne la cible et ne mute pas l\'entrée', () => {
    const src = ['a', 'b', 'c'];
    expect(reorder(src, 0, 99)).toEqual(['b', 'c', 'a']);
    expect(src).toEqual(['a', 'b', 'c']);
  });

  it('renvoie une copie inchangée pour un indice source hors bornes', () => {
    expect(reorder(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
  });
});
