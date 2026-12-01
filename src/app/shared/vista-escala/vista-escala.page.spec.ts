import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VistaEscalaPage } from './vista-escala.page';

describe('VistaEscalaPage', () => {
  let servidorFalso: HttpTestingController;
  const paquete = {
    escalas: [
      {
        id: 'prueba', titulo: 'Escala de prueba', sinonimos: [], modulo: 'valoracion', descripcion: 'Descripción',
        items: [{ id: 'a', titulo: 'Ítem A', opciones: [{ texto: 'No', puntos: 0 }, { texto: 'Sí', puntos: 1 }] }],
        interpretacion: [{ desde: 0, hasta: 1, texto: 'Ok', nivel: 'info' }],
        notas: ['Nota de uso'], fuente: 'Fuente de prueba', licencia: 'Uso libre', autor: 'Test', revisor: null,
        fecha: '2026-12-01', version: 1,
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VistaEscalaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(id: string): HTMLElement {
    const fixture = TestBed.createComponent(VistaEscalaPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/escalas/escalas.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la escala, sus notas y el respaldo con la licencia', () => {
    const pantalla = abrir('prueba');
    expect(pantalla.querySelector('h1')?.textContent).toContain('Escala de prueba');
    expect(pantalla.querySelector('app-escala')).toBeTruthy();
    expect(pantalla.querySelector('.notas')?.textContent).toContain('Nota de uso');
    expect(pantalla.querySelector('.respaldo')?.textContent).toContain('Uso libre');
    expect(pantalla.querySelector('.respaldo')?.textContent).toContain('Pendiente de revisión');
  });

  it('avisa si la escala no existe', () => {
    expect(abrir('no-existe').textContent).toContain('No se encontró la escala.');
  });
});
