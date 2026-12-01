import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { ContenidoService } from './contenido.service';
import { PaqueteContenido } from '../modelos/ficha.model';

describe('ContenidoService', () => {
  let servicio: ContenidoService;
  let servidorFalso: HttpTestingController;

  const paquete: PaqueteContenido = {
    modulo: 'medicacion',
    version: 1,
    fichas: [
      { id: 'a', modulo: 'medicacion', titulo: 'Ficha A', sinonimos: [], avisos: [], cuerpo: [],
        fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 },
      { id: 'b', modulo: 'medicacion', titulo: 'Ficha B', sinonimos: [], avisos: [], cuerpo: [],
        fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(ContenidoService);
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('carga el paquete desde assets/contenido', async () => {
    const promesa = firstValueFrom(servicio.cargarPaquete('ejemplo'));
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    const resultado = await promesa;
    expect(resultado.modulo).toBe('medicacion');
    expect(resultado.fichas.length).toBe(2);
  });

  it('devuelve una ficha por su id', async () => {
    const promesa = firstValueFrom(servicio.obtenerFicha('ejemplo', 'b'));
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    const ficha = await promesa;
    expect(ficha?.titulo).toBe('Ficha B');
  });

  it('devuelve undefined si la ficha no existe', async () => {
    const promesa = firstValueFrom(servicio.obtenerFicha('ejemplo', 'no-existe'));
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    expect(await promesa).toBeUndefined();
  });

  it('lee el archivo una sola vez aunque lo pidan dos veces', async () => {
    const primera = firstValueFrom(servicio.cargarPaquete('ejemplo'));
    const segunda = firstValueFrom(servicio.cargarPaquete('ejemplo'));
    servidorFalso.expectOne('assets/contenido/ejemplo.json').flush(paquete);
    expect((await primera).fichas.length).toBe(2);
    expect((await segunda).fichas.length).toBe(2);
  });

  it('avisa con un error si el archivo no existe', async () => {
    const promesa = firstValueFrom(servicio.cargarPaquete('inexistente'));
    servidorFalso.expectOne('assets/contenido/inexistente.json')
      .flush('No encontrado', { status: 404, statusText: 'Not Found' });
    let error: unknown;
    try {
      await promesa;
    } catch (e) {
      error = e;
    }
    expect(error).toBeTruthy();
  });
});