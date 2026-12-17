import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ANCHO_TARJETA_MM, CalibracionPantallaService, PX_POR_MM_SIN_CALIBRAR, pxPorMmDesdeTarjeta } from './calibracion-pantalla.service';

describe('CalibracionPantallaService (AMBO-146)', () => {
  beforeEach(() => localStorage.clear());

  it('convierte el ancho de la tarjeta en píxeles por milímetro', () => {
    expect(pxPorMmDesdeTarjeta(ANCHO_TARJETA_MM * 4)).toBeCloseTo(4);
    expect(pxPorMmDesdeTarjeta(428)).toBeCloseTo(5, 1);
  });

  it('sin calibrar usa el valor del navegador', () => {
    const servicio = TestBed.inject(CalibracionPantallaService);
    expect(servicio.calibrada()).toBe(false);
    expect(servicio.pxPorMm()).toBeCloseTo(PX_POR_MM_SIN_CALIBRAR);
  });

  it('guarda la calibración en el teléfono y se puede restablecer', () => {
    const servicio = TestBed.inject(CalibracionPantallaService);
    servicio.calibrar(ANCHO_TARJETA_MM * 6);
    expect(servicio.calibrada()).toBe(true);
    expect(servicio.pxPorMm()).toBeCloseTo(6);
    expect(Number(localStorage.getItem('ambo.calibracion-pantalla'))).toBeCloseTo(6);
    servicio.restablecer();
    expect(servicio.calibrada()).toBe(false);
    expect(localStorage.getItem('ambo.calibracion-pantalla')).toBeNull();
  });

  it('ignora valores inválidos', () => {
    const servicio = TestBed.inject(CalibracionPantallaService);
    servicio.calibrar(0);
    servicio.calibrar(Number.NaN);
    expect(servicio.calibrada()).toBe(false);
  });
});
