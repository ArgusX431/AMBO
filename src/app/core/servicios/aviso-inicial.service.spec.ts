import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { AvisoInicialService, VERSION_AVISO } from './aviso-inicial.service';

describe('AvisoInicialService', () => {
  beforeEach(() => localStorage.clear());

  it('la primera vez no está aceptado', () => {
    expect(TestBed.inject(AvisoInicialService).aceptado()).toBe(false);
  });

  it('al aceptar queda guardado en el teléfono', () => {
    TestBed.inject(AvisoInicialService).aceptar();
    TestBed.resetTestingModule();
    expect(TestBed.inject(AvisoInicialService).aceptado()).toBe(true);
  });

  it('si se aceptó una versión anterior, lo vuelve a pedir', () => {
    localStorage.setItem('ambo.aviso-aceptado', String(VERSION_AVISO - 1));
    expect(TestBed.inject(AvisoInicialService).aceptado()).toBe(false);
  });

  it('ignora valores guardados inválidos', () => {
    localStorage.setItem('ambo.aviso-aceptado', 'sí');
    expect(TestBed.inject(AvisoInicialService).aceptado()).toBe(false);
  });
});
