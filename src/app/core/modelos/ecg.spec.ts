import { describe, expect, it } from 'vitest';
import { GRUPOS_RITMO, RITMOS_ECG, fuenteDe, generarTrazado } from './ecg';

/** Cuenta picos de R (cruces hacia arriba de un umbral). */
function picos(y: number[], umbral = 0.6): number {
  let c = 0;
  for (let i = 1; i < y.length; i++) if (y[i - 1] < umbral && y[i] >= umbral) c++;
  return c;
}

const ritmo = (id: string) => RITMOS_ECG.find((r) => r.id === id)!;

describe('ECG: biblioteca de ritmos (AMBO-290)', () => {
  it('cada ritmo tiene datos completos, grupo válido e id único', () => {
    expect(new Set(RITMOS_ECG.map((r) => r.id)).size).toBe(RITMOS_ECG.length);
    for (const r of RITMOS_ECG) {
      expect(GRUPOS_RITMO).toContain(r.grupo);
      for (const campo of [r.nombre, r.resumen, r.frecuencia, r.regularidad, r.ondaP, r.qrs]) expect(campo.trim(), r.id).not.toBe('');
      expect(r.claves.length, r.id).toBeGreaterThan(0);
    }
  });

  it('no habla de dosis ni de energía de descarga', () => {
    const texto = JSON.stringify(RITMOS_ECG);
    expect(texto).not.toMatch(/\b\d+\s*(mg|mcg|ml|j|joules?)\b/i);
  });

  it('el trazado sinusal a 75 por minuto muestra unos 7 u 8 latidos en 6 segundos', () => {
    const n = picos(generarTrazado(ritmo('sinusal').trazado, 'sinusal'));
    expect(n).toBeGreaterThanOrEqual(7);
    expect(n).toBeLessThanOrEqual(8);
  });

  it('la taquicardia tiene más latidos que la bradicardia', () => {
    const rapida = picos(generarTrazado(ritmo('taquicardia-sinusal').trazado, 'a'));
    const lenta = picos(generarTrazado(ritmo('bradicardia-sinusal').trazado, 'b'));
    expect(rapida).toBeGreaterThan(lenta);
  });

  it('la asistolia es casi plana y el trazado es siempre el mismo para el mismo ritmo', () => {
    const plana = generarTrazado(ritmo('asistolia').trazado, 'asistolia');
    expect(Math.max(...plana.map(Math.abs))).toBeLessThan(0.1);
    const fv = ritmo('fibrilacion-ventricular');
    expect(generarTrazado(fv.trazado, fv.id)).toEqual(generarTrazado(fv.trazado, fv.id));
  });

  it('AMBO-294: suma arritmia sinusal y ritmo de la unión, y cada ritmo tiene fuente', () => {
    expect(RITMOS_ECG.map((r) => r.id)).toEqual(expect.arrayContaining(['arritmia-sinusal', 'ritmo-union']));
    for (const r of RITMOS_ECG) expect(fuenteDe(r).url, r.id).toMatch(/^https:\/\/litfl\.com\//);
  });

  it('la arritmia sinusal varía la distancia entre latidos y el ritmo de la unión es lento', () => {
    const union = picos(generarTrazado(ritmo('ritmo-union').trazado, 'ritmo-union'));
    expect(union).toBeGreaterThanOrEqual(4);
    expect(union).toBeLessThanOrEqual(6);
    const y = generarTrazado(ritmo('arritmia-sinusal').trazado, 'arritmia-sinusal');
    const idx: number[] = [];
    for (let i = 1; i < y.length; i++) if (y[i - 1] < 0.6 && y[i] >= 0.6) idx.push(i);
    const rr = idx.slice(1).map((v, i) => v - idx[i]);
    expect(Math.max(...rr) - Math.min(...rr)).toBeGreaterThan(24); // más de 0,12 s (paso 0,005 s)
  });
});
