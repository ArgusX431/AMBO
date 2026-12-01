import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FavoritosService } from './favoritos.service';

describe('FavoritosService', () => {
  beforeEach(() => localStorage.clear());

  it('agrega y quita favoritos', () => {
    const servicio = TestBed.inject(FavoritosService);
    expect(servicio.esFavorito('medicacion', 'elec-clk')).toBe(false);
    expect(servicio.alternar('medicacion', 'elec-clk')).toBe(true);
    expect(servicio.esFavorito('medicacion', 'elec-clk')).toBe(true);
    expect(servicio.alternar('medicacion', 'elec-clk')).toBe(false);
    expect(servicio.esFavorito('medicacion', 'elec-clk')).toBe(false);
  });

  it('distingue la misma ficha en paquetes distintos', () => {
    const servicio = TestBed.inject(FavoritosService);
    servicio.alternar('medicacion', 'a');
    expect(servicio.esFavorito('valoracion', 'a')).toBe(false);
  });

  it('recuerda los favoritos la próxima vez que se abre la app', () => {
    TestBed.inject(FavoritosService).alternar('medicacion', 'sol-sf-09');
    TestBed.resetTestingModule();
    expect(TestBed.inject(FavoritosService).esFavorito('medicacion', 'sol-sf-09')).toBe(true);
  });

  it('si lo guardado está roto, arranca sin favoritos', () => {
    localStorage.setItem('ambo.favoritos', '{no es json');
    expect(TestBed.inject(FavoritosService).claves()).toEqual([]);
  });
});
