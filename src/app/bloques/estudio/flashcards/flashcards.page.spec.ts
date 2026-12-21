import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FlashcardsPage } from './flashcards.page';
import flashcards from '../../../../assets/estudio/flashcards.json';

describe('FlashcardsPage (AMBO-310)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(FlashcardsPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/estudio/flashcards.json').flush(flashcards);
    fixture.detectChanges();
    return fixture;
  }

  const click = (el: HTMLElement, sel: string) => (el.querySelector(sel) as HTMLElement).click();

  it('muestra el frente y al tocar gira al dorso', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.frente')?.textContent).toBe(flashcards.tarjetas[0].frente);
    click(el, '.tarjeta');
    fixture.detectChanges();
    expect(el.querySelector('.dorso')?.textContent).toBe(flashcards.tarjetas[0].dorso);
    expect(el.querySelector('.fuente-tarjeta')?.textContent).toContain(flashcards.tarjetas[0].fuente.texto);
  });

  it('se puede marcar como sabida y queda guardada', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    click(el, '#marcar-sabida');
    fixture.detectChanges();
    expect(el.querySelector('#marcar-sabida')?.textContent).toContain('Sabida');
    expect(el.querySelector('#contador-sabidas')?.textContent).toContain('1');
    expect(JSON.parse(localStorage.getItem('ambo.estudio')!).sabidas).toEqual([flashcards.tarjetas[0].id]);
  });

  it('puede ocultar las sabidas y filtrar por tema', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    click(el, '#marcar-sabida');
    click(el, '#ocultar-sabidas');
    fixture.detectChanges();
    expect(el.querySelector('.posicion')?.textContent).toContain(`de ${flashcards.tarjetas.length - 1}`);
    Array.from(el.querySelectorAll<HTMLElement>('.tema-chip')).find((c) => c.textContent?.trim() === 'Medicación y cálculos')!.click();
    fixture.detectChanges();
    expect(el.querySelector('.frente')?.textContent).toContain('NPO');
  });
});
