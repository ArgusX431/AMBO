import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VistaLegalPage } from './vista-legal.page';

describe('VistaLegalPage', () => {
  let servidorFalso: HttpTestingController;
  const paquete = {
    documentos: [
      {
        id: 'privacidad', titulo: 'Política de privacidad', version: 2, fecha: '2026-12-01', resumen: 'Resumen corto',
        secciones: [{ titulo: 'Qué datos guarda', parrafos: ['Párrafo uno', 'Párrafo dos'] }],
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VistaLegalPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(id: string): HTMLElement {
    const fixture = TestBed.createComponent(VistaLegalPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/legal/legal.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el título, la versión, el resumen y las secciones', () => {
    const pantalla = abrir('privacidad');
    expect(pantalla.querySelector('h1')?.textContent).toBe('Política de privacidad');
    expect(pantalla.querySelector('.version')?.textContent).toContain('Versión 2 · 01/12/2026');
    expect(pantalla.querySelector('.resumen')?.textContent).toContain('Resumen corto');
    expect(pantalla.querySelectorAll('.seccion p').length).toBe(2);
  });

  it('avisa si el documento no existe', () => {
    expect(abrir('nada').textContent).toContain('No se encontró el documento.');
  });
});
