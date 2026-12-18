import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FrasesPage } from './frases.page';
import frases from '../../../../assets/comunicacion/frases.json';

describe('FrasesPage (AMBO-210)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir() {
    const fixture = TestBed.createComponent(FrasesPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/comunicacion/frases.json').flush(frases);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el aviso de borrador y un selector con los 3 idiomas', () => {
    const el = abrir().nativeElement as HTMLElement;
    expect(el.querySelector('app-aviso')?.textContent).toContain('borrador');
    expect(el.querySelectorAll('ion-segment-button').length).toBe(3);
  });

  it('en portugués muestra cada frase en español con su traducción', () => {
    const el = abrir().nativeElement as HTMLElement;
    const primera = el.querySelector('#frase-dolor-2') as HTMLElement;
    expect(primera.querySelector('.es')?.textContent).toContain('¿Dónde le duele?');
    expect(primera.querySelector('.traduccion')?.textContent).toContain('Onde dói?');
    expect(primera.querySelector('.traduccion')?.getAttribute('lang')).toBe('pt');
  });

  it('si el idioma no tiene traducción, avisa que está pendiente', () => {
    const fixture = abrir();
    fixture.componentInstance.idioma.set('gn');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#frase-dolor-2 .pendiente')?.textContent).toContain('guaraní pendiente');
  });
});
