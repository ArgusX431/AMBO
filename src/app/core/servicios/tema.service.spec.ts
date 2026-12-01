import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

describe('TemaService', () => {
  const html = () => document.documentElement;
  const tienePaletaOscura = () => html().classList.contains('ion-palette-dark');
  let matchMediaOriginal: typeof window.matchMedia;

  /** Simula que el celular está en modo claro u oscuro. */
  function simularSistema(oscuro: boolean): void {
    window.matchMedia = (query: string) =>
      ({
        matches: oscuro,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList;
  }

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
    localStorage.clear();
    html().classList.remove('ion-palette-dark');
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
  });

  it('por defecto está en automático y sigue al celular', () => {
    simularSistema(true);
    const servicio = TestBed.inject(TemaService);
    expect(servicio.tema()).toBe('automatico');
    expect(tienePaletaOscura()).toBe(true);
  });

  it('modo noche pone la paleta oscura aunque el celular esté en claro', () => {
    simularSistema(false);
    const servicio = TestBed.inject(TemaService);
    servicio.cambiar('noche');
    expect(tienePaletaOscura()).toBe(true);
    expect(servicio.oscuro()).toBe(true);
  });

  it('modo claro saca la paleta oscura aunque el celular esté en oscuro', () => {
    simularSistema(true);
    const servicio = TestBed.inject(TemaService);
    servicio.cambiar('claro');
    expect(tienePaletaOscura()).toBe(false);
    expect(servicio.oscuro()).toBe(false);
  });

  it('recuerda la elección la próxima vez que se abre la app', () => {
    simularSistema(false);
    TestBed.inject(TemaService).cambiar('noche');
    expect(localStorage.getItem('ambo.tema')).toBe('noche');

    TestBed.resetTestingModule(); // como si se cerrara y se volviera a abrir la app
    html().classList.remove('ion-palette-dark');
    const otraVez = TestBed.inject(TemaService);
    expect(otraVez.tema()).toBe('noche');
    expect(tienePaletaOscura()).toBe(true);
  });
});
