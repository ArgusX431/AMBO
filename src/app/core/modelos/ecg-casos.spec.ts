import { describe, expect, it } from 'vitest';
import { CASOS_ECG } from './ecg-casos';
import { RITMOS_ECG } from './ecg';

describe('ECG: casos prácticos (AMBO-293)', () => {
  const ids = new Set(RITMOS_ECG.map((r) => r.id));

  it('cada caso tiene el ritmo correcto entre 4 opciones distintas que existen', () => {
    expect(new Set(CASOS_ECG.map((c) => c.id)).size).toBe(CASOS_ECG.length);
    for (const c of CASOS_ECG) {
      expect(ids.has(c.ritmo), c.id).toBe(true);
      expect(c.opciones, c.id).toContain(c.ritmo);
      expect(new Set(c.opciones).size, c.id).toBe(4);
      for (const o of c.opciones) expect(ids.has(o), `${c.id}: ${o}`).toBe(true);
      expect(c.porQue.trim() && c.primerPaso.trim(), c.id).toBeTruthy();
    }
  });

  it('sin dosis, energías ni datos personales', () => {
    const texto = JSON.stringify(CASOS_ECG);
    expect(texto).not.toMatch(/\b\d+\s*(mg|mcg|ml|j|joules?)\b/i);
    expect(texto).not.toMatch(/\b(años|DNI|HC|historia clínica)\b/i);
  });
});
