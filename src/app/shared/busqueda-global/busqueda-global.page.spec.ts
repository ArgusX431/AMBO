import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { BusquedaGlobalPage } from './busqueda-global.page';
import { Ficha, ModuloId, PaqueteContenido } from '../../core/modelos/ficha.model';

function ficha(id: string, modulo: ModuloId, titulo: string, sinonimos: string[] = []): Ficha {
  return { id, modulo, titulo, sinonimos, avisos: [], cuerpo: [],
    fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-12-01', version: 1 };
}

const medicacion: PaqueteContenido = {
  modulo: 'medicacion',
  version: 1,
  fichas: [ficha('clk', 'medicacion', 'Cloruro de potasio', ['KCl', 'potasio'])],
};

const valoracion: PaqueteContenido = {
  modulo: 'valoracion',
  version: 1,
  fichas: [ficha('glasgow', 'valoracion', 'Escala de Glasgow', ['GCS'])],
};

describe('BusquedaGlobalPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BusquedaGlobalPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir() {
    const fixture = TestBed.createComponent(BusquedaGlobalPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/indice.json').flush({ paquetes: ['medicacion', 'valoracion'] });
    servidorFalso.expectOne('assets/contenido/medicacion.json').flush(medicacion);
    servidorFalso.expectOne('assets/contenido/valoracion.json').flush(valoracion);
    fixture.detectChanges();
    return fixture;
  }

  function buscar(fixture: ReturnType<typeof abrir>, texto: string): HTMLElement {
    fixture.componentInstance['texto'].set(texto);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('con el buscador vacío muestra una ayuda y ningún resultado', () => {
    const pantalla = abrir().nativeElement as HTMLElement;
    expect(pantalla.querySelector('.ayuda')).toBeTruthy();
    expect(pantalla.querySelectorAll('ion-item').length).toBe(0);
  });

  it('encuentra fichas de cualquier módulo y muestra a qué módulo pertenecen', () => {
    const fixture = abrir();
    const potasio = buscar(fixture, 'potasio').querySelectorAll('ion-item');
    expect(potasio.length).toBe(1);
    expect(potasio[0].textContent).toContain('Medicación y terapia EV');

    const glasgow = buscar(fixture, 'gcs').querySelectorAll('ion-item');
    expect(glasgow.length).toBe(1);
    expect(glasgow[0].textContent).toContain('Escala de Glasgow');
    expect(glasgow[0].textContent).toContain('Valoración y escalas');
  });

  it('al tocar un resultado abre la ficha', () => {
    const fixture = abrir();
    buscar(fixture, 'glasgow');
    const router = TestBed.inject(Router);
    const enlace = fixture.debugElement.query(By.directive(RouterLink));
    expect(router.serializeUrl(enlace.injector.get(RouterLink).urlTree!)).toBe('/ficha/valoracion/glasgow');
  });

  it('si un paquete no se puede leer, igual busca en los demás', () => {
    const fixture = TestBed.createComponent(BusquedaGlobalPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/indice.json').flush({ paquetes: ['medicacion', 'roto'] });
    servidorFalso.expectOne('assets/contenido/medicacion.json').flush(medicacion);
    servidorFalso.expectOne('assets/contenido/roto.json').flush('No', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(buscar(fixture, 'kcl').querySelectorAll('ion-item').length).toBe(1);
  });
});
