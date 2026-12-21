import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { BuscadorLenguajePage } from './buscador-lenguaje.page';
import omaha from '../../../../assets/lenguaje/omaha.json';

describe('BuscadorLenguajePage (AMBO-275)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(BuscadorLenguajePage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/lenguaje/omaha.json').flush(omaha);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra todos los resultados, cada uno con su sistema', () => {
    const el: HTMLElement = crear().nativeElement;
    const items = el.querySelectorAll('.resultado-lenguaje');
    expect(items.length).toBe(118);
    expect(Array.from(el.querySelectorAll('.sistema')).every((b) => b.textContent?.trim() === 'Omaha')).toBe(true);
  });

  it('filtra por dominio con los chips', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const chips = Array.from(el.querySelectorAll<HTMLElement>('.dominio-chip'));
    chips.find((c) => c.textContent?.trim() === 'Ambiental')!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.resultado-lenguaje').length).toBe(4);
  });

  it('muestra la escala CCE y la nota de la biblioteca personal', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelector('#escala-cce')?.textContent).toContain('Conocimiento superior');
    expect(el.querySelector('#nota-lenguaje')?.textContent).toContain('biblioteca personal');
  });

  it('al tocar un problema abre el armador de enunciado en formato r/c y m/p', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const item = Array.from(el.querySelectorAll<HTMLElement>('.resultado-lenguaje')).find((i) => i.textContent?.includes('Dolor'))!;
    item.click();
    fixture.detectChanges();
    expect(el.querySelector('app-armar-enunciado')?.textContent).toContain('Problema Omaha: Dolor');
    item.click();
    fixture.detectChanges();
    expect(el.querySelector('app-armar-enunciado')).toBeNull();
  });

  it('avisa si no se pudo cargar', () => {
    const fixture = TestBed.createComponent(BuscadorLenguajePage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/lenguaje/omaha.json').flush('x', { status: 404, statusText: 'No' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('#error-lenguaje')).toBeTruthy();
  });
});
