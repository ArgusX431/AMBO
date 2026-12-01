import { describe, it, expect } from 'vitest';
import { formatearFecha } from './formatear-fecha';

describe('formatearFecha', () => {
  it('pasa AAAA-MM-DD a DD/MM/AAAA', () => {
    expect(formatearFecha('2026-11-30')).toBe('30/11/2026');
  });

  it('si el texto no tiene ese formato lo devuelve igual', () => {
    expect(formatearFecha('noviembre 2026')).toBe('noviembre 2026');
  });
});
