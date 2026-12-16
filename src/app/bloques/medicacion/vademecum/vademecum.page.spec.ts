import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VademecumPage } from './vademecum.page';
import vademecum from '../../../../assets/contenido/vademecum.json';

describe('VademecumPage (AMBO-112)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  it('avisa que no hay dosis y lista las fichas del vademécum', () => {
    const fixture = TestBed.createComponent(VademecumPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/contenido/vademecum.json').flush(vademecum);
    fixture.detectChanges();
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-aviso')?.textContent).toContain('Sin dosis');
    expect(pantalla.textContent).toContain('Ceftriaxona');
  });
});
