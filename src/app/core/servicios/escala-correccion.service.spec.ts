import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { EscalaCorreccionService, FilaEscala, validarEscala } from './escala-correccion.service';

const fila = (desde: number | null, hasta: number | null, unidades: number | null): FilaEscala => ({ desde, hasta, unidades });

describe('validarEscala (AMBO-125)', () => {
  it('acepta una escala bien cargada, con la última fila abierta', () => {
    expect(validarEscala([fila(10, 20, 1), fila(21, 30, 2), fila(31, null, 3)])).toEqual([]);
  });

  it('pide al menos una fila', () => {
    expect(validarEscala([])).toEqual(['Agregá al menos una fila.']);
  });

  it('avisa campos vacíos, rangos invertidos y superpuestos, sin proponer valores', () => {
    const errores = validarEscala([fila(null, 20, 1), fila(30, 25, null), fila(24, null, 2)]);
    expect(errores.some((e) => e.includes('Fila 1') && e.includes('desde'))).toBe(true);
    expect(errores.some((e) => e.includes('Fila 2') && e.includes('unidades'))).toBe(true);
    expect(errores.some((e) => e.includes('Fila 2') && e.includes('mayor'))).toBe(true);
    expect(errores.some((e) => e.includes('superpone'))).toBe(true);
  });

  it('solo la última fila puede quedar sin "hasta"', () => {
    expect(validarEscala([fila(10, null, 1), fila(20, 30, 2)]).some((e) => e.includes('solo la última'))).toBe(true);
  });
});

describe('EscalaCorreccionService (AMBO-125)', () => {
  beforeEach(() => localStorage.clear());

  it('guarda la escala en el teléfono, la vuelve a leer y la borra', () => {
    const servicio = TestBed.inject(EscalaCorreccionService);
    expect(servicio.guardar([fila(10, 20, 1), fila(21, null, 2)])).toEqual([]);
    expect(JSON.parse(localStorage.getItem('ambo.escala-correccion')!)).toHaveLength(2);
    expect(servicio.filas()).toHaveLength(2);
    servicio.borrar();
    expect(servicio.filas()).toEqual([]);
    expect(localStorage.getItem('ambo.escala-correccion')).toBeNull();
  });

  it('no guarda una escala con errores', () => {
    const servicio = TestBed.inject(EscalaCorreccionService);
    expect(servicio.guardar([fila(20, 10, 1)]).length).toBeGreaterThan(0);
    expect(localStorage.getItem('ambo.escala-correccion')).toBeNull();
  });

  it('ignora lo guardado si está roto', () => {
    localStorage.setItem('ambo.escala-correccion', '{"no":"es una lista"}');
    expect(TestBed.inject(EscalaCorreccionService).filas()).toEqual([]);
  });
});
