import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ValoracionPage } from './valoracion.page';

describe('ValoracionPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lista las escalas del módulo de valoración', () => {
    const fixture = TestBed.createComponent(ValoracionPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/escalas/escalas.json').flush({
      escalas: [
        { id: 'a', titulo: 'Escala A', modulo: 'valoracion', descripcion: '' },
        { id: 'b', titulo: 'Escala de otro bloque', modulo: 'emergencias', descripcion: '' },
      ],
    });
    fixture.detectChanges();
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.escala h2')).map((h) => (h as HTMLElement).textContent);
    expect(titulos).toEqual(['Escala A']);
  });

  it('tiene el acceso al contador de frecuencias', () => {
    const fixture = TestBed.createComponent(ValoracionPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/escalas/escalas.json').flush({ escalas: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#item-frecuencias')?.textContent).toContain('frecuencia respiratoria');
  });
});
