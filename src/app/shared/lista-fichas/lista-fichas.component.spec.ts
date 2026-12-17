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
      { id: 'sf', modulo: 'medicacion', titulo: 'Solución fisiológica', categoria: 'Cristaloides', sinonimos: ['SF'], avisos: [],
        cuerpo: [], fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 },
      { id: 'clk', modulo: 'medicacion', titulo: 'Cloruro de potasio', categoria: 'Electrolitos', sinonimos: ['KCl'], avisos: [], altoRiesgo: true,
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

  describe('filtro por categoría (AMBO-180)', () => {
    function crearConFiltro() {
      const fixture = TestBed.createComponent(ListaFichasComponent);
      fixture.componentRef.setInput('paquete', 'ejemplo');
      fixture.componentRef.setInput('categorias', ['Cristaloides', 'Electrolitos', 'Coloides']);
      fixture.detectChanges();
      servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
      fixture.detectChanges();
      return fixture;
    }
    const fichasVisibles = (el: HTMLElement) => el.querySelectorAll('ion-item').length;
    const chip = (el: HTMLElement, texto: string) =>
      Array.from(el.querySelectorAll('.categoria-chip')).find((c) => c.textContent?.trim() === texto) as HTMLElement;

    it('sin categorías no muestra el filtro', () => {
      expect(crear().nativeElement.querySelector('.filtro-categorias')).toBeNull();
    });

    it('muestra "Todas" y una opción por categoría, aunque todavía no tenga fichas', () => {
      const el = crearConFiltro().nativeElement as HTMLElement;
      expect(Array.from(el.querySelectorAll('.categoria-chip')).map((c) => c.textContent?.trim())).toEqual(['Todas', 'Cristaloides', 'Electrolitos', 'Coloides']);
    });

    it('al elegir una categoría muestra solo sus fichas, y tocarla de nuevo vuelve a todas', () => {
      const fixture = crearConFiltro();
      const el = fixture.nativeElement as HTMLElement;
      chip(el, 'Electrolitos').click();
      fixture.detectChanges();
      expect(fichasVisibles(el)).toBe(1);
      expect(el.textContent).toContain('Cloruro de potasio');
      chip(el, 'Electrolitos').click();
      fixture.detectChanges();
      expect(fichasVisibles(el)).toBe(2);
    });

    it('avisa cuando la categoría todavía no tiene fichas', () => {
      const fixture = crearConFiltro();
      const el = fixture.nativeElement as HTMLElement;
      chip(el, 'Coloides').click();
      fixture.detectChanges();
      expect(el.textContent).toContain('Todavía no hay fichas de Coloides.');
    });

    it('el filtro y la búsqueda se combinan', () => {
      const fixture = crearConFiltro();
      fixture.componentInstance.elegirCategoria('Cristaloides');
      fixture.componentInstance['texto'].set('kcl');
      fixture.detectChanges();
      expect(fichasVisibles(fixture.nativeElement)).toBe(0);
    });
  });
});
