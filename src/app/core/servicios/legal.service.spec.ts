import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LegalService } from './legal.service';

describe('LegalService', () => {
  let servicio: LegalService;
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(LegalService);
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('busca un documento por id y pide el archivo una sola vez', () => {
    let titulo: string | undefined;
    let inexistente: unknown = 'sin respuesta';
    servicio.obtenerDocumento('privacidad').subscribe((d) => (titulo = d?.titulo));
    servidorFalso.expectOne('assets/legal/legal.json').flush({ documentos: [{ id: 'privacidad', titulo: 'Política' }] });
    servicio.obtenerDocumento('otro').subscribe((d) => (inexistente = d));
    servidorFalso.expectNone('assets/legal/legal.json');
    expect(titulo).toBe('Política');
    expect(inexistente).toBeUndefined();
  });
});
