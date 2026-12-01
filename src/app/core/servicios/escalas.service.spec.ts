import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { EscalasService } from './escalas.service';

describe('EscalasService', () => {
  let servicio: EscalasService;
  let servidorFalso: HttpTestingController;
  const paquete = { escalas: [{ id: 'apgar', titulo: 'APGAR' }, { id: 'otra', titulo: 'Otra' }] };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(EscalasService);
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lee las escalas una sola vez', async () => {
    const primera = firstValueFrom(servicio.obtenerEscalas());
    const segunda = firstValueFrom(servicio.obtenerEscala('otra'));
    servidorFalso.expectOne('assets/escalas/escalas.json').flush(paquete);
    expect((await primera).length).toBe(2);
    expect((await segunda)?.titulo).toBe('Otra');
  });

  it('devuelve undefined si la escala no existe', async () => {
    const promesa = firstValueFrom(servicio.obtenerEscala('no-existe'));
    servidorFalso.expectOne('assets/escalas/escalas.json').flush(paquete);
    expect(await promesa).toBeUndefined();
  });
});
