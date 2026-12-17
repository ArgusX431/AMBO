import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { ApositosPage } from './apositos.page';
import apositos from '../../../../assets/heridas/apositos.json';

@Component({ template: '' })
class BandejaFalsa {}

describe('ApositosPage (AMBO-164)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: 'bandeja/:id', component: BandejaFalsa }])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir() {
    const fixture = TestBed.createComponent(ApositosPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/heridas/apositos.json').flush(apositos);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra cada apósito con su tarjeta', () => {
    const pantalla = abrir().nativeElement as HTMLElement;
    expect(pantalla.querySelectorAll('.aposito').length).toBe(apositos.apositos.length);
    expect(pantalla.textContent).toContain('Hidrocoloide');
    expect(pantalla.textContent).toContain('Cómo elegir');
  });

  it('cada apósito enlaza al apósito de la bandeja de curaciones', () => {
    const pantalla = abrir().nativeElement as HTMLElement;
    const enlaces = pantalla.querySelectorAll('.aposito .ir-bandeja');
    expect(enlaces.length).toBe(apositos.apositos.length);
    for (const e of Array.from(enlaces)) {
      expect(e.textContent).toContain('bandeja de curaciones');
    }
  });

  it('el enlace navega a la bandeja', async () => {
    const fixture = abrir();
    const router = TestBed.inject(Router);
    (fixture.nativeElement.querySelector('.ir-bandeja') as HTMLElement).click();
    await fixture.whenStable();
    expect(router.url).toBe('/bandeja/curaciones?ver=aposito');
  });

  it('avisa si no se pudo cargar', () => {
    const fixture = TestBed.createComponent(ApositosPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/heridas/apositos.json').flush('', { status: 404, statusText: 'No' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar los apósitos.');
  });
});
