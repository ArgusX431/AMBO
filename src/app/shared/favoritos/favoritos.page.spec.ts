import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FavoritosPage } from './favoritos.page';
import { FavoritosService } from '../../core/servicios/favoritos.service';
import { Ficha, PaqueteContenido } from '../../core/modelos/ficha.model';

function ficha(id: string, titulo: string): Ficha {
  return { id, modulo: 'medicacion', titulo, sinonimos: [], avisos: [], cuerpo: [],
    fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-12-01', version: 1 };
}

const medicacion: PaqueteContenido = {
  modulo: 'medicacion',
  version: 1,
  fichas: [ficha('sf', 'Solución fisiológica'), ficha('clk', 'Cloruro de potasio'), ficha('dx', 'Dextrosa 5 %')],
};

describe('FavoritosPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [FavoritosPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir() {
    const fixture = TestBed.createComponent(FavoritosPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/indice.json').flush({ paquetes: ['medicacion'] });
    servidorFalso.expectOne('assets/contenido/medicacion.json').flush(medicacion);
    fixture.detectChanges();
    return fixture;
  }

  it('sin favoritos muestra cómo agregarlos', () => {
    const pantalla = abrir().nativeElement as HTMLElement;
    expect(pantalla.querySelector('.vacio')).toBeTruthy();
    expect(pantalla.querySelectorAll('ion-item').length).toBe(0);
  });

  it('muestra solo las favoritas, ordenadas por título', () => {
    const favoritos = TestBed.inject(FavoritosService);
    favoritos.alternar('medicacion', 'sf');
    favoritos.alternar('medicacion', 'clk');
    const items = abrir().nativeElement.querySelectorAll('ion-item');
    expect(Array.from(items).map((i) => (i as HTMLElement).querySelector('h2')?.textContent)).toEqual([
      'Cloruro de potasio',
      'Solución fisiológica',
    ]);
  });

  it('si se quita un favorito, desaparece de la lista', () => {
    const favoritos = TestBed.inject(FavoritosService);
    favoritos.alternar('medicacion', 'sf');
    const fixture = abrir();
    favoritos.alternar('medicacion', 'sf');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ion-item').length).toBe(0);
  });
});
