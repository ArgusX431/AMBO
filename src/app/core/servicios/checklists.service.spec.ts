import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChecklistsService } from './checklists.service';

describe('ChecklistsService', () => {
  let servicio: ChecklistsService;
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(ChecklistsService);
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('busca una lista por id y pide el archivo una sola vez', () => {
    let encontrada: string | undefined;
    let inexistente: unknown = 'sin respuesta';
    servicio.obtenerChecklist('b').subscribe((l) => (encontrada = l?.titulo));
    servidorFalso.expectOne('assets/checklists/checklists.json').flush({
      checklists: [
        { id: 'a', titulo: 'Lista A' },
        { id: 'b', titulo: 'Lista B' },
      ],
    });
    servicio.obtenerChecklist('zzz').subscribe((l) => (inexistente = l));
    servidorFalso.expectNone('assets/checklists/checklists.json');
    expect(encontrada).toBe('Lista B');
    expect(inexistente).toBeUndefined();
  });
});
