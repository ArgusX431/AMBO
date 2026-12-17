import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { NeurologicaPage } from './neurologica.page';
import neurologica from '../../../../assets/contenido/neurologica.json';

describe('NeurologicaPage (AMBO-144)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('enlaza a Glasgow y a la regla de pupilas, y lista las fichas del motor', () => {
    const fixture = TestBed.createComponent(NeurologicaPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/neurologica.json').flush(neurologica);
    fixture.detectChanges();
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.querySelector('.ir-glasgow')?.textContent).toContain('Glasgow');
    expect(pantalla.querySelector('.ir-pupilas')?.textContent).toContain('pupilas');
    expect(pantalla.textContent).toContain('Nivel de conciencia');
  });
});
