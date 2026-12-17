import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PupilasPage } from './pupilas.page';
import { ANCHO_TARJETA_MM, CalibracionPantallaService } from '../../../core/servicios/calibracion-pantalla.service';

describe('PupilasPage (AMBO-146)', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function crear() {
    const fixture = TestBed.createComponent(PupilasPage);
    fixture.detectChanges();
    return fixture;
  }

  it('dibuja los círculos de 1 a 9 mm y avisa si no está calibrada', () => {
    const el = crear().nativeElement as HTMLElement;
    expect(el.querySelectorAll('.circulo').length).toBe(9);
    expect(el.querySelector('app-aviso')?.textContent).toContain('no calibraste');
  });

  it('el tamaño de los círculos sigue la calibración', () => {
    TestBed.inject(CalibracionPantallaService).calibrar(ANCHO_TARJETA_MM * 10);
    const el = crear().nativeElement as HTMLElement;
    const cuatro = el.querySelectorAll('.circulo')[3] as HTMLElement;
    expect(cuatro.style.width).toBe('40px');
    expect(el.querySelector('app-aviso')).toBeNull();
  });

  it('el paso de calibración guarda el ancho de la tarjeta', () => {
    const fixture = crear();
    const pagina = fixture.componentInstance;
    pagina.empezarCalibracion();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.tarjeta')).not.toBeNull();
    pagina.ajustar(new CustomEvent('ionInput', { detail: { value: ANCHO_TARJETA_MM * 5 } }));
    pagina.guardar();
    fixture.detectChanges();
    expect(TestBed.inject(CalibracionPantallaService).pxPorMm()).toBeCloseTo(5);
    expect(pagina.calibrando()).toBe(false);
  });
});
