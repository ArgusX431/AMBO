import { describe, it, expect } from 'vitest';
import { avisosRcp, faltaParaCambio, formatearCronometro } from './avisos';

const ids = (reanimadores: 1 | 2, segundos: number) => avisosRcp(reanimadores, segundos).map((a) => a.id);

describe('avisosRcp', () => {
  it('con 1 reanimador: pedir ayuda y guía de ventilaciones, nunca el cambio', () => {
    expect(ids(1, 0)).toEqual(['pedir-ayuda', 'guia-ventilaciones']);
    expect(ids(1, 120)).toEqual(['pedir-ayuda', 'guia-ventilaciones']);
  });

  it('con 2 o más: aviso de control de ritmo y cambio cada 2 minutos, durante 10 s', () => {
    expect(ids(2, 0)).toEqual([]);
    expect(ids(2, 119)).toEqual([]);
    expect(ids(2, 120)).toEqual(['cambio']);
    expect(ids(2, 129)).toEqual(['cambio']);
    expect(ids(2, 130)).toEqual([]);
    expect(ids(2, 240)).toEqual(['cambio']);
  });

  it('con 2 o más no muestra los avisos del modo de 1 reanimador', () => {
    expect(ids(2, 120)).not.toContain('pedir-ayuda');
    expect(ids(2, 120)).not.toContain('guia-ventilaciones');
  });
});

describe('cronómetro', () => {
  it('cuenta lo que falta para el próximo cambio', () => {
    expect(faltaParaCambio(0)).toBe(120);
    expect(faltaParaCambio(100)).toBe(20);
    expect(faltaParaCambio(125)).toBe(115);
  });

  it('formatea minutos y segundos', () => {
    expect(formatearCronometro(0)).toBe('00:00');
    expect(formatearCronometro(135.7)).toBe('02:15');
    expect(formatearCronometro(600)).toBe('10:00');
  });
});
