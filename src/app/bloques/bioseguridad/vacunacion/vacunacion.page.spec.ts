import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { VacunacionPage } from './vacunacion.page';
import { CALENDARIO_VACUNACION } from './calendario';

describe('VacunacionPage (AMBO-234/235)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function abrir() {
    const fixture = TestBed.createComponent(VacunacionPage);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra la versión del calendario y la fecha de revisión', () => {
    const texto = (abrir().nativeElement as HTMLElement).querySelector('.version')?.textContent ?? '';
    expect(texto).toContain('2026');
    expect(texto).toContain('Resolución 339/2026');
    expect(texto).toMatch(/Revisado en Ambo: \d{4}-\d{2}-\d{2}/);
  });

  it('filtra por edad o grupo', () => {
    const fixture = abrir();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.grupo-calendario').length).toBe(CALENDARIO_VACUNACION.grupos.length);
    fixture.componentInstance.elegir('gestantes');
    fixture.detectChanges();
    const grupos = el.querySelectorAll('.grupo-calendario');
    expect(grupos.length).toBe(1);
    expect(grupos[0].textContent).toContain('VSR');
    fixture.componentInstance.elegir('gestantes');
    fixture.detectChanges();
    expect(el.querySelectorAll('.grupo-calendario').length).toBe(CALENDARIO_VACUNACION.grupos.length);
  });

  it('los grupos sin hitos verificados mandan al calendario oficial', () => {
    const el = abrir().nativeElement as HTMLElement;
    expect(el.querySelector('[data-grupo="lactantes"] .sin-hitos')?.textContent).toContain('calendario oficial');
  });

  it('enlaza al calendario oficial del Ministerio y no trae cantidades', () => {
    const el = abrir().nativeElement as HTMLElement;
    expect(el.querySelectorAll('.enlace-oficial').length).toBe(CALENDARIO_VACUNACION.enlaces.length);
    expect(CALENDARIO_VACUNACION.enlaces.every((e) => e.url.startsWith('https://www.argentina.gob.ar/'))).toBe(true);
    expect(el.textContent).not.toMatch(/\d+[.,]?\d*\s*(ml|mL|mg|UI)\b/);
  });

  it('enlaza a las fichas de cada vacuna (AMBO-236)', () => {
    expect((abrir().nativeElement as HTMLElement).querySelector('.ir-fichas-vacunas')).not.toBeNull();
  });
});
