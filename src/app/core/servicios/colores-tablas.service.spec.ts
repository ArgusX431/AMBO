import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ColoresTablasService } from './colores-tablas.service';

describe('ColoresTablasService', () => {
  beforeEach(() => localStorage.clear());

  it('cambia el color de una fila y lo guarda en el teléfono', () => {
    TestBed.inject(ColoresTablasService).cambiar('tubos', 'edta', { nombre: 'rosa', hex: '#F06292' });
    TestBed.resetTestingModule();
    const servicio = TestBed.inject(ColoresTablasService);
    expect(servicio.de('tubos')).toEqual({ edta: { nombre: 'rosa', hex: '#F06292' } });
    expect(servicio.personalizada('tubos')).toBe(true);
  });

  it('restablece una fila o toda la tabla', () => {
    const servicio = TestBed.inject(ColoresTablasService);
    servicio.cambiar('tubos', 'edta', { nombre: 'rosa', hex: '#F06292' });
    servicio.cambiar('tubos', 'heparina', { nombre: 'verde claro', hex: '#81C784' });
    servicio.restablecer('tubos', 'edta');
    expect(Object.keys(servicio.de('tubos'))).toEqual(['heparina']);
    servicio.restablecer('tubos');
    expect(servicio.personalizada('tubos')).toBe(false);
  });

  it('ignora datos guardados inválidos', () => {
    localStorage.setItem('ambo.colores-tablas', '{"tubos":{"edta":{"nombre":"x","hex":"rojo"}}}');
    expect(TestBed.inject(ColoresTablasService).de('tubos')).toEqual({});
  });
});
