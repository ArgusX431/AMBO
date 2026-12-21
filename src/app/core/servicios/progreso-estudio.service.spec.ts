import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ProgresoEstudioService } from './progreso-estudio.service';

describe('ProgresoEstudioService', () => {
  beforeEach(() => localStorage.clear());

  it('marca y desmarca tarjetas sabidas y lo guarda', () => {
    const s = TestBed.inject(ProgresoEstudioService);
    expect(s.alternarSabida('fc-1')).toBe(true);
    expect(s.esSabida('fc-1')).toBe(true);
    expect(JSON.parse(localStorage.getItem('ambo.estudio')!).sabidas).toEqual(['fc-1']);
    expect(s.alternarSabida('fc-1')).toBe(false);
    expect(s.esSabida('fc-1')).toBe(false);
  });

  it('lee lo guardado y tolera datos rotos', () => {
    localStorage.setItem('ambo.estudio', JSON.stringify({ sabidas: ['a', 3] }));
    expect(TestBed.inject(ProgresoEstudioService).esSabida('a')).toBe(true);
    TestBed.resetTestingModule();
    localStorage.setItem('ambo.estudio', '{roto');
    expect(TestBed.inject(ProgresoEstudioService).sabidas().size).toBe(0);
  });

  it('registra la última respuesta de cada pregunta', () => {
    const s = TestBed.inject(ProgresoEstudioService);
    s.registrarRespuesta('p-1', false);
    s.registrarRespuesta('p-1', true);
    expect(s.respuestas()).toEqual({ 'p-1': true });
    expect(JSON.parse(localStorage.getItem('ambo.estudio')!).respuestas).toEqual({ 'p-1': true });
  });

  it('reinicia el progreso', () => {
    const s = TestBed.inject(ProgresoEstudioService);
    s.alternarSabida('a');
    s.registrarRespuesta('p', true);
    s.reiniciar();
    expect(s.sabidas().size).toBe(0);
    expect(s.respuestas()).toEqual({});
  });
});
