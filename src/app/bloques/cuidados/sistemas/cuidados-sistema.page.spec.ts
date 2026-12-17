import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CuidadosSistemaPage } from './cuidados-sistema.page';
import { SISTEMAS_CUIDADOS } from '../../../core/modelos/cuidados-sistema';
import paquete from '../../../../assets/contenido/cuidados-sistema.json';

describe('CuidadosSistemaPage (AMBO-196)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(CuidadosSistemaPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/cuidados-sistema.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('usa el motor de fichas con filtro por los 6 sistemas', () => {
    const el = abrir();
    expect(el.querySelector('app-lista-fichas')).toBeTruthy();
    const chips = Array.from(el.querySelectorAll('.categoria-chip')).map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Todas', ...SISTEMAS_CUIDADOS]);
  });

  it('aclara la diferencia con la valoración por sistemas', () => {
    expect(abrir().querySelector('app-aviso')?.textContent).toContain('Valoración por sistemas');
  });
});
