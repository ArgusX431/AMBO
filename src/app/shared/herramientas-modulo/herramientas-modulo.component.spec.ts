import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { HerramientasModuloComponent } from './herramientas-modulo.component';

describe('HerramientasModuloComponent', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lista solo las tablas y checklists del módulo', () => {
    const fixture = TestBed.createComponent(HerramientasModuloComponent);
    fixture.componentRef.setInput('modulo', 'medicacion');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush({
      tablas: [
        { id: 't1', titulo: 'Tabla de medicación', modulo: 'medicacion', descripcion: '' },
        { id: 't2', titulo: 'Tabla de laboratorio', modulo: 'laboratorio', descripcion: '' },
      ],
    });
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({
      checklists: [{ id: 'c1', titulo: 'Lista de medicación', modulo: 'medicacion', descripcion: '' }],
    });
    fixture.detectChanges();
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.herramienta-modulo h2')).map((h) => (h as HTMLElement).textContent);
    expect(titulos).toEqual(['Tabla de medicación', 'Lista de medicación']);
  });

  it('si no hay nada para el módulo, no muestra la sección', () => {
    const fixture = TestBed.createComponent(HerramientasModuloComponent);
    fixture.componentRef.setInput('modulo', 'pae');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush({ tablas: [] });
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.herramientas-modulo')).toBeNull();
  });
});
