import { describe, it, expect } from 'vitest';
import { BPM_POR_DEFECTO, Metronomo, limitarBpm } from './metronomo';

describe('limitarBpm', () => {
  it('deja el ritmo entre 100 y 120, con 110 por defecto', () => {
    expect(new Metronomo().bpm).toBe(110);
    expect(BPM_POR_DEFECTO).toBe(110);
    expect(limitarBpm(90)).toBe(100);
    expect(limitarBpm(130)).toBe(120);
    expect(limitarBpm(104.6)).toBe(105);
    expect(limitarBpm(Number.NaN)).toBe(110);
  });
});

describe('Metronomo', () => {
  it('el intervalo es estable durante 10 minutos', () => {
    const metronomo = new Metronomo(110);
    metronomo.iniciar(0);
    const tiempos: number[] = [];
    // Igual que en la app: se programa de a pedacitos de 25 ms.
    for (let ahora = 0; ahora <= 600; ahora += 0.025) {
      tiempos.push(...metronomo.programarHasta(ahora + 0.1).map((l) => l.tiempo));
    }
    const periodo = 60 / 110;
    for (let i = 1; i < tiempos.length; i++) {
      expect(Math.abs(tiempos[i] - tiempos[i - 1] - periodo)).toBeLessThan(1e-9);
    }
    // Sin error acumulado: el latido 1100 cae exactamente a los 600 s.
    expect(tiempos[1100]).toBeCloseTo(600, 9);
    expect(tiempos.length).toBeGreaterThanOrEqual(1100);
  });

  it('no repite latidos ya programados', () => {
    const metronomo = new Metronomo(120);
    metronomo.iniciar(10);
    expect(metronomo.programarHasta(11).map((l) => l.tiempo)).toEqual([10, 10.5]);
    expect(metronomo.programarHasta(11)).toEqual([]);
    expect(metronomo.programarHasta(12).map((l) => l.indice)).toEqual([2, 3]);
  });

  it('cambiar el ritmo no corta: el próximo latido queda en su lugar', () => {
    const metronomo = new Metronomo(100);
    metronomo.iniciar(0);
    metronomo.programarHasta(1); // latidos en 0 y 0,6
    metronomo.cambiarBpm(120);
    const siguientes = metronomo.programarHasta(2.3).map((l) => l.tiempo);
    expect(siguientes[0]).toBeCloseTo(1.2, 9);
    expect(siguientes[1] - siguientes[0]).toBeCloseTo(0.5, 9);
    expect(metronomo.bpm).toBe(120);
  });
});

describe('Metronomo con otro rango', () => {
  it('acepta un límite propio (por ejemplo, para la guía de goteo)', () => {
    const metronomo = new Metronomo(21, (n) => Math.max(1, Math.min(250, Math.round(n))));
    expect(metronomo.bpm).toBe(21);
    metronomo.cambiarBpm(400);
    expect(metronomo.bpm).toBe(250);
  });
});
