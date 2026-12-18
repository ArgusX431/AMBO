import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LenguajeService } from './lenguaje.service';
import omaha from '../../../assets/lenguaje/omaha.json';
import {
  CATEGORIAS_OMAHA,
  DOMINIOS_OMAHA,
  ESCALA_CCE,
  MODIFICADORES_ALCANCE,
  MODIFICADORES_TIPO,
  OBJETIVOS_OMAHA,
  PROBLEMAS_OMAHA,
  PaqueteOmaha,
} from '../modelos/omaha';

describe('LenguajeService', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('pide omaha.json una sola vez', () => {
    const servicio = TestBed.inject(LenguajeService);
    let cantidad = 0;
    servicio.cargarOmaha().subscribe((p) => (cantidad = p.problemas.length));
    servidorFalso.expectOne('assets/lenguaje/omaha.json').flush(omaha);
    servicio.cargarOmaha().subscribe();
    servidorFalso.expectNone('assets/lenguaje/omaha.json');
    expect(cantidad).toBe(42);
  });
});

describe('Omaha: JSON (AMBO-274)', () => {
  const paquete = omaha as unknown as PaqueteOmaha;

  it('tiene exactamente los mismos datos que omaha.ts', () => {
    expect(paquete.dominios).toEqual(DOMINIOS_OMAHA);
    expect(paquete.problemas).toEqual(PROBLEMAS_OMAHA);
    expect(paquete.modificadoresTipo).toEqual(MODIFICADORES_TIPO);
    expect(paquete.modificadoresAlcance).toEqual(MODIFICADORES_ALCANCE);
    expect(paquete.categorias).toEqual(CATEGORIAS_OMAHA);
    expect(paquete.objetivos).toEqual(OBJETIVOS_OMAHA);
    expect(paquete.escala).toEqual(ESCALA_CCE);
  });

  it('cada problema apunta a un dominio que existe', () => {
    const dominios = new Set(paquete.dominios.map((d) => d.id));
    for (const p of paquete.problemas) expect(dominios.has(p.dominio), p.id).toBe(true);
  });

  it('cita la fuente oficial', () => {
    expect(paquete.enlaces.every((e) => e.startsWith('https://www.omahasystem.org/'))).toBe(true);
    expect(paquete.autor).toBe('Equipo Ambo');
  });
});
