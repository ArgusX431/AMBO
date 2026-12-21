import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProgresoEstudioPage } from './progreso.page';
import flashcards from '../../../../assets/estudio/flashcards.json';
import preguntas from '../../../../assets/estudio/preguntas.json';

describe('ProgresoEstudioPage (AMBO-313)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(ProgresoEstudioPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/estudio/flashcards.json').flush(flashcards);
    servidorFalso.expectOne('assets/estudio/preguntas.json').flush(preguntas);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el avance de cada tema según lo guardado', () => {
    const t = flashcards.tarjetas[0];
    localStorage.setItem('ambo.estudio', JSON.stringify({ sabidas: [t.id], respuestas: {} }));
    const el: HTMLElement = crear().nativeElement;
    const fila = Array.from(el.querySelectorAll('.fila-tema')).find((f) => f.textContent?.includes(t.tema))!;
    expect(fila.textContent).toContain('Flashcards: 1 de');
    expect(el.querySelector('#avance-general')?.textContent).not.toContain(' 0 %');
  });

  it('reinicia con dos toques', () => {
    localStorage.setItem('ambo.estudio', JSON.stringify({ sabidas: [flashcards.tarjetas[0].id], respuestas: {} }));
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const boton = () => el.querySelector('#reiniciar-progreso') as HTMLElement;
    boton().click();
    fixture.detectChanges();
    expect(boton().textContent).toContain('Tocá de nuevo');
    boton().click();
    fixture.detectChanges();
    expect(el.querySelector('#avance-general')?.textContent).toContain('0 %');
  });
});
