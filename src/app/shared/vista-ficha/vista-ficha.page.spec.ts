import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { VistaFichaPage } from './vista-ficha.page';
import { PaqueteContenido } from '../../core/modelos/ficha.model';

describe('VistaFichaPage', () => {
  let servidorFalso: HttpTestingController;

  const paquete: PaqueteContenido = {
    modulo: 'medicacion',
    version: 1,
    fichas: [
      {
        id: 'clk',
        modulo: 'medicacion',
        titulo: 'Cloruro de potasio',
        altoRiesgo: true,
        sinonimos: ['KCl'],
        avisos: [{ nivel: 'critico', texto: 'Nunca en bolo.' }],
        datos: [{ etiqueta: 'Presentación', valor: 'Ampollas de 5 mL' }],
        enlaces: [{ texto: 'Buscar en el Vademécum Nacional', url: 'http://anmatvademecum.servicios.pami.org.ar/index.html' }],
        cie11: [{ codigo: 'BA00', titulo: 'Hipertensión esencial', id: '761947693' }],
        cuerpo: [{ titulo: 'Cuidados de enfermería', puntos: ['Verificar la dilución.'], irA: [{ texto: 'Canalización venosa periférica (paso a paso)', ruta: '/checklist/proc-canalizacion' }] }],
        fuente: 'Guía de prueba',
        autor: 'Agustina',
        revisor: null,
        fecha: '2026-11-30',
        version: 2,
      },
      {
        id: 'sf',
        modulo: 'medicacion',
        titulo: 'Solución fisiológica',
        sinonimos: [],
        avisos: [],
        cuerpo: [],
        usarEnCalculos: true,
        fuente: 'Guía de prueba',
        autor: 'Agustina',
        revisor: 'Nahuel',
        fecha: '2026-12-01',
        version: 1,
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VistaFichaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrirFixture(id: string) {
    const fixture = TestBed.createComponent(VistaFichaPage);
    fixture.componentRef.setInput('paquete', 'ejemplo');
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    fixture.detectChanges();
    return fixture;
  }

  function abrir(id: string): HTMLElement {
    const fixture = TestBed.createComponent(VistaFichaPage);
    fixture.componentRef.setInput('paquete', 'ejemplo');
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el título y el contenido de la ficha', () => {
    const pantalla = abrir('clk');
    expect(pantalla.querySelector('h1')?.textContent).toContain('Cloruro de potasio');
    expect(pantalla.textContent).toContain('Cuidados de enfermería');
    expect(pantalla.textContent).toContain('Verificar la dilución.');
  });

  it('muestra los avisos destacados', () => {
    const avisos = Array.from(abrir('clk').querySelectorAll('.aviso-critico')).map((a) => a.textContent ?? '');
    expect(avisos.every((t) => t.includes('Crítico'))).toBe(true);
    expect(avisos.some((t) => t.includes('Nunca en bolo.'))).toBe(true);
  });

  it('muestra el respaldo y marca las fichas sin revisar', () => {
    const respaldo = abrir('clk').querySelector('.respaldo');
    expect(respaldo?.textContent).toContain('Guía de prueba');
    expect(respaldo?.textContent).toContain('30/11/2026');
    expect(respaldo?.textContent).toContain('Pendiente de revisión');
  });

  it('muestra quién revisó cuando la ficha está validada', () => {
    const respaldo = abrir('sf').querySelector('.respaldo');
    expect(respaldo?.textContent).toContain('Nahuel');
    expect(respaldo?.textContent).not.toContain('Pendiente de revisión');
  });

  it('el botón de reportar error ya trae el id de la ficha', () => {
    const boton = abrir('clk').querySelector('.reportar') as unknown as { href?: string } | null;
    // Ionic pasa el enlace como propiedad del elemento (no como atributo).
    const url = new URL(boton?.href ?? '');
    expect(url.pathname).toContain('/issues/new');
    expect(url.searchParams.get('title')).toContain('(clk)');
    expect(url.searchParams.get('body')).toContain('**Versión:** 2');
  });

  it('la estrella agrega y quita la ficha de favoritos', () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(VistaFichaPage);
    fixture.componentRef.setInput('paquete', 'ejemplo');
    fixture.componentRef.setInput('id', 'clk');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    fixture.detectChanges();
    const estrella = () => fixture.nativeElement.querySelector('.favorito') as HTMLElement;
    expect(estrella().getAttribute('aria-label')).toBe('Agregar a favoritos');
    estrella().click();
    fixture.detectChanges();
    expect(estrella().getAttribute('aria-label')).toBe('Quitar de favoritos');
    expect(localStorage.getItem('ambo.favoritos')).toContain('ejemplo/clk');
  });

  it('muestra la tabla de datos rápidos solo si la ficha tiene datos', () => {
    expect(abrir('clk').querySelector('.datos')?.textContent).toContain('Ampollas de 5 mL');
  });

  it('sin datos rápidos no muestra la tabla', () => {
    expect(abrir('sf').querySelector('.datos')).toBeNull();
  });

  it('una solución se puede pasar a la calculadora y al balance con nombre y volumen', () => {
    const fixture = abrirFixture('sf');
    const router = TestBed.inject(Router);
    const urls = fixture.debugElement
      .queryAll(By.directive(RouterLink))
      .map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!));
    expect(urls).toContain('/calculos/gotas-min?volumen=500&solucion=Soluci%C3%B3n%20fisiol%C3%B3gica');
    expect(urls).toContain('/calculos/balance-hidrico?tipo=parenteral&ml=500&detalle=Soluci%C3%B3n%20fisiol%C3%B3gica');
  });

  it('un medicamento de alto riesgo muestra primero el aviso destacado de doble chequeo', () => {
    const avisos = abrir('clk').querySelectorAll('app-aviso');
    expect(avisos[0].classList).toContain('aviso-alto-riesgo');
    expect(avisos[0].textContent).toContain('doble chequeo');
  });

  it('las fichas comunes no muestran el aviso de alto riesgo', () => {
    expect(abrir('sf').querySelector('.aviso-alto-riesgo')).toBeNull();
  });

  it('las fichas que no son soluciones no muestran esos botones', () => {
    expect(abrir('clk').querySelector('.usar-solucion')).toBeNull();
  });

  it('avisa si la ficha no existe', () => {
    expect(abrir('no-existe').textContent).toContain('No se encontró la ficha.');
  });

  it('muestra los enlaces oficiales y los abre en el navegador (AMBO-113)', () => {
    const enlace = abrir('clk').querySelector('.enlaces a.enlace-externo') as HTMLAnchorElement;
    expect(enlace.textContent).toContain('Vademécum Nacional');
    expect(enlace.getAttribute('href')).toBe('http://anmatvademecum.servicios.pami.org.ar/index.html');
    expect(enlace.getAttribute('target')).toBe('_blank');
    expect(enlace.getAttribute('rel')).toContain('noopener');
  });

  it('sin enlaces no muestra la sección', () => {
    expect(abrir('sf').querySelector('.enlaces')).toBeNull();
  });

  it('una sección puede enlazar a otra pantalla de la app', () => {
    const enlaces = abrir('clk').querySelectorAll('.ir-a .ir-a-enlace');
    expect(enlaces.length).toBe(1);
    expect(enlaces[0].textContent).toContain('Canalización venosa periférica');
  });

  it('el enlace lleva a esa pantalla', () => {
    const fixture = abrirFixture('clk');
    const router = TestBed.inject(Router);
    const enlace = fixture.debugElement.query(By.css('.ir-a-enlace'));
    expect(router.serializeUrl(enlace.injector.get(RouterLink).urlTree!)).toBe('/checklist/proc-canalizacion');
  });

  it('sin enlaces internos no muestra el bloque', () => {
    expect(abrir('sf').querySelector('.ir-a')).toBeNull();
  });

  it('muestra el código CIE-11 con enlace al navegador oficial de la OMS (AMBO-182)', () => {
    const el = abrir('clk');
    const enlace = el.querySelector('.cie11 a.enlace-cie11') as HTMLAnchorElement;
    expect(enlace.textContent).toContain('BA00');
    expect(enlace.textContent).toContain('Hipertensión esencial');
    expect(enlace.getAttribute('href')).toBe('https://icd.who.int/browse/latest-release/mms/es#761947693');
    expect(enlace.getAttribute('target')).toBe('_blank');
    expect(el.querySelector('.cie11')?.textContent).toContain('CC BY-ND 3.0 IGO');
  });

  it('sin código CIE-11 no muestra la sección', () => {
    expect(abrir('sf').querySelector('.cie11')).toBeNull();
  });
});
