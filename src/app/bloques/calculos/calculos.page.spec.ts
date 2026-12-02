import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CalculosPage } from './calculos.page';
import { CALCULADORAS } from '../../core/modelos/calculadoras';
import { routes } from '../../app.routes';

describe('CalculosPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('lista todas las calculadoras del bloque', () => {
    const fixture = TestBed.createComponent(CalculosPage);
    fixture.detectChanges();
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.calculadora h2')).map(
      (h) => (h as HTMLElement).textContent,
    );
    expect(titulos).toEqual(CALCULADORAS.map((c) => c.titulo));
    expect(titulos.length).toBe(7);
  });

  it('las que todavía no están hechas dicen "Próximamente"', () => {
    const fixture = TestBed.createComponent(CalculosPage);
    fixture.detectChanges();
    const pendientes = CALCULADORAS.filter((c) => !c.ruta).length;
    expect(fixture.nativeElement.querySelectorAll('.proximamente ion-badge').length).toBe(pendientes);
  });

  it('cada calculadora hecha tiene su ruta registrada', () => {
    const caminos = routes.map((r) => '/' + r.path);
    for (const c of CALCULADORAS.filter((c) => c.ruta)) {
      expect(caminos, c.id).toContain(c.ruta);
    }
  });
});
