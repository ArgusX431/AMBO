import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { POSICIONES, PosicionesPage } from './posiciones.page';
import movilizacion from '../../../../assets/contenido/movilizacion.json';

describe('PosicionesPage (AMBO-205)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(PosicionesPage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra las 6 posiciones con su dibujo y un enlace a la ficha', () => {
    const el = abrir();
    expect(el.querySelectorAll('.posicion').length).toBe(6);
    expect(el.querySelectorAll('app-ilustracion-posicion svg').length).toBe(6);
    expect(el.querySelectorAll('.ir-ficha').length).toBe(6);
  });

  it('cada dibujo tiene una descripción para lectores de pantalla', () => {
    for (const svg of Array.from(abrir().querySelectorAll('app-ilustracion-posicion svg'))) {
      expect(svg.getAttribute('role')).toBe('img');
      expect((svg.getAttribute('aria-label') ?? '').length).toBeGreaterThan(40);
    }
  });

  it('cada posición enlaza a una ficha que existe', () => {
    const ids = movilizacion.fichas.map((f) => f.id);
    for (const p of POSICIONES) expect(ids).toContain(p.ficha);
  });
});
