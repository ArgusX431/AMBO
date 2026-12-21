import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { EstudiosTubosService } from './estudios-tubos.service';

describe('EstudiosTubosService (AMBO-170)', () => {
  beforeEach(() => localStorage.clear());

  it('guarda, lee y restablece los estudios de un tubo', () => {
    const s = TestBed.inject(EstudiosTubosService);
    expect(s.cambiar('citrato-32', '  ')).toHaveLength(1);
    expect(s.cambiar('citrato-32', 'x'.repeat(201))).toHaveLength(1);
    expect(s.cambiar('citrato-32', 'TP y KPTT')).toEqual([]);
    expect(s.de('citrato-32')).toBe('TP y KPTT');
    s.restablecer('citrato-32');
    expect(s.de('citrato-32')).toBeUndefined();
  });

  it('ignora valores dañados', () => {
    localStorage.setItem('ambo.estudios-tubos', JSON.stringify({ a: 'ok', b: 3 }));
    expect(TestBed.inject(EstudiosTubosService).propios()).toEqual({ a: 'ok' });
  });
});
