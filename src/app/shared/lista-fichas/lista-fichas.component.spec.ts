import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { ListaFichasComponent } from './lista-fichas.component';
import { PaqueteContenido } from '../../core/modelos/ficha.model';

describe('ListaFichasComponent', () => {
  let servidorFalso: HttpTestingController;

  const paquete: PaqueteContenido = {
    modulo: 'medicacion',
    version: 1,
    fichas: [
      { id: 'sf', modulo: 'medicacion', titulo: 'Solución fisiológica', sinonimos: ['SF'], avisos: [],
        cuerpo: [], fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 },
      { id: 'clk', modulo: 'medicacion', titulo: 'Cloruro de potasio', sinonimos: ['KCl'], avisos: [], altoRiesgo: true,
        cuerpo: [], fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ListaFichasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(ListaFichasComponent);
    fixture.componentRef.setInput('paquete', 'ejemplo');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra todas las fichas del paquete que recibe', () => {
    const fixture = crear();
    expect(fixture.nativeElement.querySelectorAll('ion-item').length).toBe(2);
  });

  it('marca con una etiqueta los medicamentos de alto riesgo', () => {
    const fixture = crear();
    const etiquetas = fixture.nativeElement.querySelectorAll('.etiqueta-alto-riesgo');
    expect(etiquetas.length).toBe(1);
    expect(etiquetas[0].closest('ion-item').textContent).toContain('Cloruro de potasio');
  });

  it('al buscar muestra solo las que coinciden', () => {
    const fixture = crear();
    fixture.componentInstance['texto'].set('kcl');
    fixture.detectChanges();
    const items = fixture.nativeElement.querySelectorAll('ion-item');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Cloruro de potasio');
  });

  it('si las fichas tienen categoría, muestra un título por grupo', () => {
    const fixture = TestBed.createComponent(ListaFichasComponent);
    fixture.componentRef.setInput('paquete', 'ejemplo');
    fixture.detectChanges();
    const conCategorias: PaqueteContenido = {
      ...paquete,
      fichas: [
        { ...paquete.fichas[0], categoria: 'Cristaloides' },
        { ...paquete.fichas[1], categoria: 'Electrolitos concentrados' },
      ],
    };
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(conCategorias);
    fixture.detectChanges();
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('ion-item-divider')).map(
      (t) => (t as HTMLElement).textContent?.trim(),
    );
    expect(titulos).toEqual(['Cristaloides', 'Electrolitos concentrados']);
  });

  it('cada ficha lleva a su vista', () => {
    const fixture = crear();
    const router = TestBed.inject(Router);
    const enlaces = fixture.debugElement.queryAll(By.directive(RouterLink));
    const urls = enlaces.map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!));
    expect(urls).toEqual(['/ficha/ejemplo/sf', '/ficha/ejemplo/clk']);
  });
});