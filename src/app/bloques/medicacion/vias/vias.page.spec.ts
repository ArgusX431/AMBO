import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ViasPage } from './vias.page';
import vias from '../../../../assets/contenido/vias.json';

describe('ViasPage (AMBO-128)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('avisa que no hay dosis y lista las fichas de vías', () => {
    const fixture = TestBed.createComponent(ViasPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/vias.json').flush(vias);
    fixture.detectChanges();
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-aviso')?.textContent).toContain('Sin dosis');
    expect(pantalla.textContent).toContain('Vía intramuscular');
    expect(pantalla.querySelectorAll('app-ilustracion-via svg').length).toBe(2);
  });
});
