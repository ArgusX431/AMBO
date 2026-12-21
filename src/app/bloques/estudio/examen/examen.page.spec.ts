import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ExamenPage } from './examen.page';
import preguntas from '../../../../assets/estudio/preguntas.json';

describe('ExamenPage (AMBO-312)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    servidorFalso.verify();
    vi.useRealTimers();
  });

  function crear() {
    const fixture = TestBed.createComponent(ExamenPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/estudio/preguntas.json').flush(preguntas);
    fixture.detectChanges();
    return fixture;
  }

  const click = (el: HTMLElement, sel: string) => (el.querySelector(sel) as HTMLElement).click();
  // El examen arranca con 10 preguntas por defecto (o menos, si no hay tantas).
  const total = Math.min(10, preguntas.preguntas.length);

  it('rinde todo bien y muestra puntaje final y respuestas', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    click(el, '#empezar-examen');
    fixture.detectChanges();
    expect(el.querySelector('#reloj')?.textContent).toContain(`${total}:00`);
    for (let i = 0; i < total; i++) {
      const enunciado = el.querySelector('.enunciado')?.textContent;
      const p = preguntas.preguntas.find((q) => q.enunciado === enunciado)!;
      Array.from(el.querySelectorAll<HTMLElement>('.opcion'))[p.correcta].click();
      fixture.detectChanges();
      if (i < total - 1) click(el, '#examen-siguiente');
      fixture.detectChanges();
    }
    click(el, '#terminar-examen');
    fixture.detectChanges();
    expect(el.querySelector('#puntaje')?.textContent).toContain('100 / 100');
    expect(el.querySelectorAll('.revision-item').length).toBe(total);
    expect(el.querySelectorAll('.revision-item.bien').length).toBe(total);
    expect(Object.keys(JSON.parse(localStorage.getItem('ambo.estudio')!).respuestas).length).toBe(total);
  });

  it('cuando se acaba el tiempo termina solo y muestra las no respondidas', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    click(el, '#empezar-examen');
    fixture.detectChanges();
    vi.advanceTimersByTime(total * 60 * 1000);
    fixture.detectChanges();
    expect(el.querySelector('#resultado-examen')?.textContent).toContain('Se terminó el tiempo');
    expect(el.querySelector('#puntaje')?.textContent).toContain('0 / 100');
    expect(el.querySelector('#revision')?.textContent).toContain('sin responder');
  });
});
