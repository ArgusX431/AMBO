import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContadorGoteoPage } from './contador-goteo.page';
import { VibracionService } from '../../../core/servicios/vibracion.service';

describe('ContadorGoteoPage', () => {
  let fixture: ComponentFixture<ContadorGoteoPage>;
  let pagina: ContadorGoteoPage;
  let reloj = 0;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    reloj = 0;
    fixture = TestBed.createComponent(ContadorGoteoPage);
    pagina = fixture.componentInstance;
    pagina.ahora = () => reloj;
    fixture.detectChanges();
  });

  it('10 toques en 30 s muestran 20 gotas/min', () => {
    pagina.iniciar();
    for (let i = 0; i < 10; i++) {
      reloj += 2_500;
      pagina.tocar();
    }
    reloj = 30_000;
    pagina.refrescar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado .valor')?.textContent).toBe('20');
    pagina.reiniciar();
  });

  it('cada toque da respuesta visual: sube el número y cambia la animación', () => {
    pagina.iniciar();
    fixture.detectChanges();
    const zona = () => pantalla().querySelector('.zona-toque') as HTMLElement;
    const claseAntes = zona().className;
    reloj += 500;
    zona().click();
    fixture.detectChanges();
    expect(pantalla().querySelector('.toques')?.textContent).toBe('1');
    expect(zona().className).not.toBe(claseAntes);
    pagina.reiniciar();
  });

  it('con el goteo indicado muestra la diferencia', () => {
    pagina.objetivo.set('15');
    pagina.iniciar();
    for (let i = 0; i < 10; i++) {
      reloj += 2_500;
      pagina.tocar();
    }
    reloj = 30_000;
    pagina.refrescar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.comparacion')?.textContent).toBe('Va más rápido que lo indicado: +5 gotas/min (+33 %).');
    pagina.reiniciar();
  });

  it('cada toque vibra', () => {
    const vibrar = vi.spyOn(TestBed.inject(VibracionService), 'vibrar').mockReturnValue(true);
    pagina.iniciar();
    reloj += 500;
    pagina.tocar();
    reloj += 500;
    pagina.tocar();
    expect(vibrar).toHaveBeenCalledTimes(2);
    pagina.reiniciar();
  });

  it('el modo Guiar muestra la guía de goteo con el goteo indicado', () => {
    pagina.objetivo.set('21');
    pagina.elegirModo(new CustomEvent('ionChange', { detail: { value: 'guiar' } }));
    fixture.detectChanges();
    expect(pantalla().querySelector('app-guia-goteo')).toBeTruthy();
    expect(pantalla().querySelector('.zona-toque:not(.guia)')).toBeNull();
    expect(pantalla().querySelector('.intervalo')?.textContent).toContain('2,86 s');
  });
});
