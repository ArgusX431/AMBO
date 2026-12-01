import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { LetraService } from './letra.service';

describe('LetraService', () => {
  const clases = () => document.documentElement.classList;

  beforeEach(() => {
    localStorage.clear();
    clases().remove('letra-grande', 'letra-muy-grande');
  });

  it('por defecto usa el tamaño normal', () => {
    const servicio = TestBed.inject(LetraService);
    expect(servicio.tamano()).toBe('normal');
    expect(clases().contains('letra-grande')).toBe(false);
    expect(clases().contains('letra-muy-grande')).toBe(false);
  });

  it('cambia entre los tres tamaños sin dejar clases viejas', () => {
    const servicio = TestBed.inject(LetraService);
    servicio.cambiar('grande');
    expect(clases().contains('letra-grande')).toBe(true);
    servicio.cambiar('muy-grande');
    expect(clases().contains('letra-muy-grande')).toBe(true);
    expect(clases().contains('letra-grande')).toBe(false);
    servicio.cambiar('normal');
    expect(clases().contains('letra-muy-grande')).toBe(false);
  });

  it('recuerda la elección la próxima vez que se abre la app', () => {
    TestBed.inject(LetraService).cambiar('muy-grande');
    TestBed.resetTestingModule();
    clases().remove('letra-muy-grande');
    const otraVez = TestBed.inject(LetraService);
    expect(otraVez.tamano()).toBe('muy-grande');
    expect(clases().contains('letra-muy-grande')).toBe(true);
  });
});
