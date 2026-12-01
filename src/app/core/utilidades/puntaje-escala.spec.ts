import { describe, it, expect } from 'vitest';
import { calcularPuntaje } from './puntaje-escala';
import { Escala } from '../modelos/escala.model';

const escala: Escala = {
  id: 'prueba',
  titulo: 'Escala de prueba',
  sinonimos: [],
  modulo: 'valoracion',
  descripcion: '',
  items: [
    { id: 'a', titulo: 'A', opciones: [{ texto: 'no', puntos: 0 }, { texto: 'algo', puntos: 1 }, { texto: 'sí', puntos: 2 }] },
    { id: 'b', titulo: 'B', opciones: [{ texto: 'no', puntos: 0 }, { texto: 'sí', puntos: 2 }] },
  ],
  interpretacion: [
    { desde: 0, hasta: 1, texto: 'Bajo', nivel: 'critico' },
    { desde: 2, hasta: 4, texto: 'Bien', nivel: 'info' },
  ],
  notas: [],
  fuente: 'Prueba',
  licencia: 'Prueba',
  autor: 'Test',
  revisor: null,
  fecha: '2026-12-01',
  version: 1,
};

describe('calcularPuntaje', () => {
  it('sin respuestas da 0 y no interpreta', () => {
    const r = calcularPuntaje(escala, {});
    expect(r).toMatchObject({ total: 0, respondidos: 0, completa: false, interpretacion: null, minimo: 0, maximo: 4 });
  });

  it('con respuestas parciales suma pero todavía no interpreta', () => {
    const r = calcularPuntaje(escala, { a: 2 });
    expect(r.total).toBe(2);
    expect(r.completa).toBe(false);
    expect(r.interpretacion).toBeNull();
  });

  it('completa, suma e interpreta según el rango', () => {
    expect(calcularPuntaje(escala, { a: 1, b: 0 }).interpretacion?.texto).toBe('Bajo');
    expect(calcularPuntaje(escala, { a: 2, b: 1 }).interpretacion?.texto).toBe('Bien');
    expect(calcularPuntaje(escala, { a: 2, b: 1 }).total).toBe(4);
  });

  it('ignora un índice de opción que no existe', () => {
    const r = calcularPuntaje(escala, { a: 9 });
    expect(r.respondidos).toBe(0);
  });
});
