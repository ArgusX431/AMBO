import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VistaChecklistPage } from './vista-checklist.page';

describe('VistaChecklistPage', () => {
  let servidorFalso: HttpTestingController;
  const paquete = {
    checklists: [
      {
        id: 'prueba', titulo: 'Lista de prueba', modulo: 'emergencias', descripcion: 'Descripción',
        secciones: [{ titulo: 'General', items: [{ id: 'a', texto: 'Ítem A' }] }],
        notas: ['Nota de uso'], fuente: 'Fuente de prueba', autor: 'Test', revisor: null,
        fecha: '2026-12-01', version: 1,
      },
      {
        id: 'proc', titulo: 'Procedimiento', modulo: 'procedimientos', descripcion: 'Paso a paso', pasoAPaso: true,
        bandeja: 'canalizacion',
        irA: [{ texto: 'Escala de Apgar', ruta: '/escala/apgar' }],
        secciones: [{ titulo: 'Pasos', items: [{ id: 'p1', texto: 'Paso 1' }] }],
        notas: [], fuente: 'Fuente', autor: 'Test', revisor: null, fecha: '2026-12-17', version: 1,
      },
    ],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [VistaChecklistPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(id: string): HTMLElement {
    const fixture = TestBed.createComponent(VistaChecklistPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/checklists/checklists.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la lista, sus notas y el respaldo', () => {
    const pantalla = abrir('prueba');
    expect(pantalla.querySelector('h1')?.textContent).toContain('Lista de prueba');
    expect(pantalla.querySelector('app-checklist')).toBeTruthy();
    expect(pantalla.querySelector('.notas')?.textContent).toContain('Nota de uso');
    expect(pantalla.querySelector('.respaldo')?.textContent).toContain('Pendiente de revisión');
  });

  it('avisa si la lista no existe', () => {
    expect(abrir('no-existe').textContent).toContain('No se encontró la lista.');
  });

  it('las listas sin vencimientos no muestran esa sección', () => {
    expect(abrir('prueba').querySelector('app-vencimientos')).toBeNull();
  });

  it('un procedimiento con bandeja enlaza a ella (AMBO-150)', () => {
    const pantalla = abrir('proc');
    expect(pantalla.querySelector('.ir-bandeja')?.textContent).toContain('Ver la bandeja');
  });

  it('una lista sin bandeja no muestra el enlace', () => {
    expect(abrir('prueba').querySelector('.ir-bandeja')).toBeNull();
  });

  it('muestra los enlaces a otras pantallas de la lista (AMBO-216)', () => {
    const enlaces = abrir('proc').querySelectorAll('.ir-a-enlace');
    expect(enlaces.length).toBe(1);
    expect(enlaces[0].textContent).toContain('Escala de Apgar');
  });

  it('una lista sin enlaces no los muestra', () => {
    expect(abrir('prueba').querySelector('.ir-a-enlace')).toBeNull();
  });
});
