import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ProgresoChecklistService } from './progreso-checklist.service';

describe('ProgresoChecklistService', () => {
  beforeEach(() => localStorage.clear());

  it('tilda y destilda ítems de una lista', () => {
    const servicio = TestBed.inject(ProgresoChecklistService);
    servicio.alternar('carro', 'precinto');
    servicio.alternar('carro', 'oxigeno');
    servicio.alternar('carro', 'precinto');
    expect(servicio.marcados('carro')).toEqual(['oxigeno']);
    expect(servicio.estaMarcado('carro', 'oxigeno')).toBe(true);
  });

  it('reiniciar vacía solo esa lista', () => {
    const servicio = TestBed.inject(ProgresoChecklistService);
    servicio.alternar('carro', 'precinto');
    servicio.alternar('bandeja', 'gasas');
    servicio.reiniciar('carro');
    expect(servicio.marcados('carro')).toEqual([]);
    expect(servicio.marcados('bandeja')).toEqual(['gasas']);
  });

  it('el avance queda guardado en el teléfono', () => {
    TestBed.inject(ProgresoChecklistService).alternar('carro', 'precinto');
    TestBed.resetTestingModule();
    expect(TestBed.inject(ProgresoChecklistService).marcados('carro')).toEqual(['precinto']);
  });

  it('ignora datos guardados con formato inválido', () => {
    localStorage.setItem('ambo.checklists', '[1,2,3]');
    expect(TestBed.inject(ProgresoChecklistService).progreso()).toEqual({});
  });
});
