/// <reference types="jest" />
import { halalFull, halalTag } from '@/lib/halal';

describe('halalTag', () => {
  it('mappe l\'échelle 1–4 sur un badge court', () => {
    expect(halalTag(1)).toBe('Souple');
    expect(halalTag(2)).toBe('Modéré');
    expect(halalTag(3)).toBe('Strict');
    expect(halalTag(4)).toBe('Strict');
  });

  it('renvoie null pour un niveau absent ou nul', () => {
    expect(halalTag(null)).toBeNull();
    expect(halalTag(undefined)).toBeNull();
    expect(halalTag(0)).toBeNull();
    expect(halalTag(5)).toBeNull();
  });
});

describe('halalFull', () => {
  it('renvoie la phrase complète pour un niveau connu', () => {
    expect(halalFull(3)).toContain('Certifié');
    expect(halalFull(1)).toContain('Auto-déclaré');
  });

  it('renvoie null quand il n\'y a pas de niveau', () => {
    expect(halalFull(null)).toBeNull();
    expect(halalFull(undefined)).toBeNull();
  });
});
