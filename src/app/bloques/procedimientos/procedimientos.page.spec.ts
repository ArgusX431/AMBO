import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProcedimientosPage } from './procedimientos.page';
import tablas from '../../../assets/tablas/tablas.json';
import bandejas from '../../../assets/bandejas/bandejas.json';

describe('ProcedimientosPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lista las tablas del bloque', () => {
    const fixture = TestBed.createComponent(ProcedimientosPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/bandejas/bandejas.json').flush(bandejas);
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    fixture.detectChanges();
    const esperadas = tablas.tablas.filter((t) => t.modulo === 'procedimientos').map((t) => t.titulo);
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.herramienta-modulo h2')).map((h) => (h as HTMLElement).textContent);
    expect(esperadas.length).toBeGreaterThan(0);
    expect(titulos).toEqual(esperadas);
  });

  it('lista las 6 bandejas; las que todavía no están dibujadas dicen "Próximamente"', () => {
    const pendientes = bandejas.bandejas.filter((b) => !b.disponible).length;
    const fixture = TestBed.createComponent(ProcedimientosPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/bandejas/bandejas.json').flush(bandejas);
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.bandeja').length).toBe(6);
    expect(fixture.nativeElement.querySelectorAll('.bandeja.proximamente').length).toBe(pendientes);
  });
});
