import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PreguntasPage } from './preguntas.page';
import preguntas from '../../../../assets/estudio/preguntas.json';

describe('PreguntasPage (AMBO-311)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(PreguntasPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/estudio/preguntas.json').flush(preguntas);
    fixture.detectChanges();
    return fixture;
  }

  const opciones = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.opcion'));

  it('la explicación aparece recién al responder y se guarda la respuesta', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const p = preguntas.preguntas[0];
    expect(el.querySelector('#explicacion')).toBeNull();
    opciones(el)[p.correcta].click();
    fixture.detectChanges();
    expect(el.querySelector('#explicacion')?.textContent).toContain('¡Correcto!');
    expect(el.querySelector('#explicacion')?.textContent).toContain(p.explicacion);
    expect(JSON.parse(localStorage.getItem('ambo.estudio')!).respuestas).toEqual({ [p.id]: true });
  });

  it('si se equivoca muestra la explicación y marca la correcta', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const p = preguntas.preguntas[0];
    const mal = p.correcta === 0 ? 1 : 0;
    opciones(el)[mal].click();
    fixture.detectChanges();
    expect(el.querySelector('#explicacion')?.textContent).toContain('No es esa.');
    expect(opciones(el)[p.correcta].classList).toContain('correcta');
    expect(opciones(el)[mal].classList).toContain('incorrecta');
    expect(el.querySelector('#aciertos')?.textContent).toContain('0 de 1');
  });

  it('avanza a la siguiente pregunta', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    opciones(el)[0].click();
    fixture.detectChanges();
    (el.querySelector('#siguiente-pregunta') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.enunciado')?.textContent).toBe(preguntas.preguntas[1].enunciado);
    expect(el.querySelector('#explicacion')).toBeNull();
  });
});
