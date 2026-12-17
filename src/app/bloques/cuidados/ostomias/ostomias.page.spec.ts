import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { OstomiasPage } from './ostomias.page';
import ostomias from '../../../../assets/contenido/ostomias.json';

describe('OstomiasPage (AMBO-157)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('lista las fichas de ostomías', () => {
    const fixture = TestBed.createComponent(OstomiasPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/ostomias.json').flush(ostomias);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Colostomía e ileostomía');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('app-ilustracion-ostomia svg').length).toBe(3);
  });
});
