import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { GlosarioPage } from './glosario.page';
import glosario from '../../../../assets/glosario/glosario.json';

describe('GlosarioPage (AMBO-318)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(GlosarioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/glosario/glosario.json').flush(glosario);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra todos los términos ordenados', () => {
    const el: HTMLElement = crear().nativeElement;
    const siglas = Array.from(el.querySelectorAll('.sigla')).map((s) => s.textContent?.trim());
    expect(siglas.length).toBe(glosario.terminos.length);
    const claves = siglas.map((x) => (x ?? '').replace(/-/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
    expect(claves).toEqual([...claves].sort((a, b) => a.localeCompare(b)));
  });

  it('busca por sigla y por significado', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const searchbar = el.querySelector('ion-searchbar')!;
    searchbar.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'nada por boca' } }));
    fixture.detectChanges();
    expect(Array.from(el.querySelectorAll('.sigla')).map((s) => s.textContent?.trim())).toEqual(['NPO']);
    searchbar.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'FC' } }));
    fixture.detectChanges();
    expect(el.querySelector('.termino')?.textContent).toContain('Frecuencia cardíaca');
  });

  it('avisa si no se pudo cargar', () => {
    const fixture = TestBed.createComponent(GlosarioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/glosario/glosario.json').flush('x', { status: 404, statusText: 'No' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('#error-glosario')).toBeTruthy();
  });
});
