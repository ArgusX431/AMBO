import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RcpPage } from './rcp.page';
import { MetronomoSonidoService } from '../../../core/servicios/metronomo-sonido.service';

describe('RcpPage', () => {
  let fixture: ComponentFixture<RcpPage>;
  let pagina: RcpPage;
  const texto = (selector: string) => (fixture.nativeElement.querySelector(selector) as HTMLElement).textContent?.trim();
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(RcpPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('arranca en adulto con un reanimador: 30:2', () => {
    expect(texto('.escenario')).toBe('Adulto · 1 reanimador · 30:2');
    expect(texto('.relacion')).toBe('30:2');
  });

  it('pediátrico con dos reanimadores muestra 15:2 y deja visible el escenario elegido', () => {
    pagina.elegirPaciente(cambio('pediatrico'));
    pagina.elegirReanimadores(cambio('2'));
    fixture.detectChanges();
    expect(texto('.escenario')).toBe('Pediátrico · 2 o más reanimadores · 15:2');
    expect(texto('.relacion')).toBe('15:2');
  });

  it('el escenario está en el encabezado fijo, no en el contenido que se desplaza', () => {
    expect(fixture.nativeElement.querySelector('ion-header .escenario')).toBeTruthy();
  });

  it('ignora valores desconocidos', () => {
    pagina.elegirPaciente(cambio('otro'));
    pagina.elegirReanimadores(cambio('7'));
    fixture.detectChanges();
    expect(texto('.relacion')).toBe('30:2');
  });

  it('avisa que el contenido está pendiente de revisión', () => {
    expect(texto('app-aviso')).toContain('pendiente de revisión');
  });

  describe('metrónomo', () => {
    afterEach(() => TestBed.inject(MetronomoSonidoService).detener());

    it('arranca en 110 por minuto y se inicia y detiene con el mismo botón', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      expect(texto('.bpm')).toBe('110 por minuto');
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(servicio.funcionando()).toBe(true);
      expect(texto('.alternar-metronomo')).toBe('Detener');
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(servicio.funcionando()).toBe(false);
    });

    it('el ritmo se ajusta con el control deslizante', () => {
      pagina.cambiarRitmo(new CustomEvent('ionChange', { detail: { value: 118 } }));
      fixture.detectChanges();
      expect(texto('.bpm')).toBe('118 por minuto');
      pagina.cambiarRitmo(new CustomEvent('ionChange', { detail: { value: 110 } }));
    });

    it('adulto: cuenta las compresiones y avisa las ventilaciones tras la 30', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo();
      servicio.latido.set(11);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 12 de 30');
      servicio.latido.set(30);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Ventilá 2 veces');
      expect(texto('.contador .ciclo')).toBe('Ciclo 1');
    });
  });
});
