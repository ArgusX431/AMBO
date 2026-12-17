import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { HeridasPage } from './heridas.page';
import heridas from '../../../../assets/contenido/heridas.json';

describe('HeridasPage (AMBO-165)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lista las fichas de heridas y enlaza a lo que ya hay sobre heridas', () => {
    const fixture = TestBed.createComponent(HeridasPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/heridas.json').flush(heridas);
    fixture.detectChanges();
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.textContent).toContain('Tipos de heridas');
    expect(pantalla.textContent).toContain('Prevención de lesiones por presión');
    for (const id of ['rel-estadios', 'rel-valoracion', 'rel-apositos', 'rel-curacion']) {
      expect(pantalla.querySelector('#' + id)).toBeTruthy();
    }
  });
});
