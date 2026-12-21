import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EstudioPage } from './estudio.page';

describe('EstudioPage', () => {
  it('lleva a la biblioteca de ritmos de ECG', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(EstudioPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#item-ecg')?.textContent).toContain('ECG');
    expect(el.querySelector('#item-ecg-guia')?.textContent).toContain('paso a paso');
    expect(el.querySelector('#item-practicas')?.textContent).toContain('Guía de prácticas');
    expect(el.querySelector('#item-casos')?.textContent).toContain('Casos ficticios');
    expect(el.querySelector('#item-glosario')?.textContent).toContain('Glosario');
    expect(el.querySelector('#item-flashcards')?.textContent).toContain('Flashcards');
    expect(el.querySelector('#item-preguntas')?.textContent).toContain('Preguntas');
    expect(el.querySelector('#item-examen')?.textContent).toContain('Modo examen');
    expect(el.querySelector('#item-progreso')?.textContent).toContain('Mi progreso');
    expect(el.textContent).not.toContain('Próximamente');
  });
});
