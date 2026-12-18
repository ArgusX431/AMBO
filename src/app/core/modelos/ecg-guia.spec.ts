import { describe, expect, it } from 'vitest';
import { PASOS_GUIA_ECG } from './ecg-guia';
import { RITMOS_ECG } from './ecg';

describe('ECG: guía paso a paso (AMBO-292)', () => {
  it('cada paso tiene un ejemplo que existe en la biblioteca', () => {
    const ids = new Set(RITMOS_ECG.map((r) => r.id));
    for (const p of PASOS_GUIA_ECG) {
      expect(ids.has(p.ejemplo), p.id).toBe(true);
      expect(p.enElEjemplo.trim(), p.id).not.toBe('');
      expect(p.queMirar.length, p.id).toBeGreaterThan(0);
    }
  });

  it('ids únicos y sin dosis', () => {
    expect(new Set(PASOS_GUIA_ECG.map((p) => p.id)).size).toBe(PASOS_GUIA_ECG.length);
    expect(JSON.stringify(PASOS_GUIA_ECG)).not.toMatch(/\b\d+\s*(mg|mcg|ml|j|joules?)\b/i);
  });
});
