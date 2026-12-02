import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { VencimientosService } from './vencimientos.service';

describe('VencimientosService', () => {
  beforeEach(() => localStorage.clear());

  it('agrega, valida y borra vencimientos por lista', () => {
    const servicio = TestBed.inject(VencimientosService);
    expect(servicio.agregar('carro', ' Adrenalina ', '2027-01-10')).toBeNull();
    expect(servicio.agregar('carro', '', '2027-01-10')).toBe('Escribí qué vence.');
    expect(servicio.agregar('carro', 'Atropina', '')).toBe('Elegí la fecha de vencimiento.');
    expect(servicio.de('carro')).toEqual([{ id: 1, nombre: 'Adrenalina', fecha: '2027-01-10' }]);
    servicio.borrar('carro', 1);
    expect(servicio.de('carro')).toEqual([]);
  });

  it('quedan guardados en el teléfono', () => {
    TestBed.inject(VencimientosService).agregar('carro', 'Amiodarona', '2027-02-01');
    TestBed.resetTestingModule();
    expect(TestBed.inject(VencimientosService).de('carro').map((v) => v.nombre)).toEqual(['Amiodarona']);
  });

  it('ignora datos guardados inválidos', () => {
    localStorage.setItem('ambo.vencimientos', '{"carro":[{"id":"x"}]}');
    expect(TestBed.inject(VencimientosService).de('carro')).toEqual([]);
  });
});
