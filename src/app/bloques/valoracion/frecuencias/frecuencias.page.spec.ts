import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrecuenciasPage } from './frecuencias.page';

describe('FrecuenciasPage', () => {
  let fixture: ComponentFixture<FrecuenciasPage>;
  let pagina: FrecuenciasPage;
  let reloj = 0;
  const pantalla = () => fixture.nativeElement as HTMLElement;
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    reloj = 0;
    fixture = TestBed.createComponent(FrecuenciasPage);
    pagina = fixture.componentInstance;
    pagina.ahora = () => reloj;
    fixture.detectChanges();
  });

  it('5 toques en 15 s muestran 20 por minuto', () => {
    pagina.elegirVentana(cambio('15'));
    pagina.iniciar();
    for (let i = 0; i < 5; i++) {
      reloj += 2_500;
      pagina.tocar();
    }
    reloj = 15_000;
    pagina.refrescar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado .valor')?.textContent).toBe('20');
    expect(pantalla().querySelector('.resultado .unidad')?.textContent).toBe('respiraciones/min');
    pagina.reiniciar();
  });

  it('en cardíaca muestra latidos por minuto', () => {
    pagina.elegirTipo(cambio('cardiaca'));
    pagina.iniciar();
    reloj += 1_000;
    pagina.tocar();
    reloj = 30_000;
    pagina.refrescar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado .unidad')?.textContent).toBe('latidos/min');
    pagina.reiniciar();
  });
});
