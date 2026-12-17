import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ModuloFichasPage } from './modulo-fichas.page';
import { routes } from '../../app.routes';

describe('ModuloFichasPage (AMBO-199)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(datos: Record<string, unknown>) {
    const fixture = TestBed.createComponent(ModuloFichasPage);
    for (const [k, v] of Object.entries(datos)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    servidorFalso.expectOne(`assets/contenido/${datos['paquete']}.json`).flush({ modulo: 'cuidados', version: 1, fichas: [] });
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el título, el aviso y la lista del paquete con sus categorías', () => {
    const el = abrir({ titulo: 'Prueba', paquete: 'prueba', categorias: ['A', 'B'], aviso: 'Un aviso.' });
    expect(el.querySelector('ion-title')?.textContent).toContain('Prueba');
    expect(el.querySelector('app-aviso')?.textContent).toContain('Un aviso.');
    expect(Array.from(el.querySelectorAll('.categoria-chip')).map((c) => c.textContent?.trim())).toEqual(['Todas', 'A', 'B']);
  });

  it('sin aviso no muestra el recuadro', () => {
    expect(abrir({ titulo: 'Prueba', paquete: 'prueba' }).querySelector('app-aviso')).toBeNull();
  });

  it('las rutas que la usan le pasan título y paquete', () => {
    const usos = routes.filter((r) => r.data?.['paquete']);
    expect(usos.length).toBeGreaterThan(0);
    for (const r of usos) {
      expect(r.data?.['titulo'], r.path).toBeTruthy();
      expect(r.data?.['volverA'], r.path).toBeTruthy();
    }
  });
});
