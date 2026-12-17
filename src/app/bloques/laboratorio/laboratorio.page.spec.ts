import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LaboratorioPage } from './laboratorio.page';
import tablas from '../../../assets/tablas/tablas.json';

describe('LaboratorioPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Las fichas de toma de muestras (AMBO-172) piden su propio JSON; acá no importa su contenido.
    servidorFalso.match('assets/contenido/laboratorio.json');
    servidorFalso.verify();
  });

  it('lista las tablas del bloque', () => {
    const fixture = TestBed.createComponent(LaboratorioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    fixture.detectChanges();
    const esperadas = tablas.tablas.filter((t) => t.modulo === 'laboratorio').map((t) => t.titulo);
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.herramienta-modulo h2')).map((h) => (h as HTMLElement).textContent);
    expect(esperadas.length).toBeGreaterThan(0);
    expect(titulos).toEqual(esperadas);
  });

  it('tiene el acceso al orden de extracción (AMBO-171)', () => {
    const fixture = TestBed.createComponent(LaboratorioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#item-orden-extraccion')?.textContent).toContain('Orden de extracción');
  });

  it('muestra las fichas de toma de muestras (AMBO-172)', () => {
    const fixture = TestBed.createComponent(LaboratorioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({ checklists: [] });
    expect(fixture.nativeElement.querySelector('app-lista-fichas')).not.toBeNull();
    servidorFalso.expectOne('assets/contenido/laboratorio.json');
  });
});
