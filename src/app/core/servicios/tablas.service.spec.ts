import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TablasService } from './tablas.service';

describe('TablasService', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('busca una tabla por id y pide el archivo una sola vez', () => {
    const servicio = TestBed.inject(TablasService);
    let titulo: string | undefined;
    servicio.obtenerTabla('b').subscribe((t) => (titulo = t?.titulo));
    servidorFalso.expectOne('assets/tablas/tablas.json').flush({ tablas: [{ id: 'a', titulo: 'A' }, { id: 'b', titulo: 'B' }] });
    servicio.obtenerTablas().subscribe();
    servidorFalso.expectNone('assets/tablas/tablas.json');
    expect(titulo).toBe('B');
  });
});
