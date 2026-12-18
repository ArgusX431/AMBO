import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LegislacionPage } from './legislacion.page';

describe('LegislacionPage (AMBO-238)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(LegislacionPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/legislacion.json').flush({ modulo: 'legislacion', version: 1, fichas: [] });
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('ya no dice "Próximamente" y aclara que no es asesoramiento legal', () => {
    const el = abrir();
    expect(el.textContent).not.toContain('Próximamente');
    expect(el.querySelector('app-aviso')?.textContent).toContain('no asesoramiento legal');
  });

  it('filtra por jurisdicción: Nación, Ciudad y Provincia de Buenos Aires', () => {
    const chips = Array.from(abrir().querySelectorAll('.categoria-chip')).map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Todas', 'Nacional', 'Ciudad de Buenos Aires', 'Provincia de Buenos Aires', 'Internacional']);
  });
});
