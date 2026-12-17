import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PatologiasPage } from './patologias.page';
import { SERVICIOS_PATOLOGIAS } from '../../core/modelos/patologias';
import patologias from '../../../assets/contenido/patologias.json';

describe('PatologiasPage (AMBO-180)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(PatologiasPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/patologias.json').flush(patologias);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('ya no dice "Próximamente" y avisa que es material de consulta', () => {
    const el = abrir();
    expect(el.textContent).not.toContain('Próximamente');
    expect(el.querySelector('app-aviso')?.textContent).toContain('no reemplaza la indicación médica');
  });

  it('filtra por los 8 servicios', () => {
    const chips = Array.from(abrir().querySelectorAll('.categoria-chip')).map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Todas', ...SERVICIOS_PATOLOGIAS]);
    expect(SERVICIOS_PATOLOGIAS.length).toBe(8);
  });

  it('tiene buscador', () => {
    expect(abrir().querySelector('ion-searchbar')).toBeTruthy();
  });
});
