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

    it('pediátrico con 2 o más: avisa las ventilaciones tras 15 compresiones', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.elegirPaciente(cambio('pediatrico'));
      pagina.elegirReanimadores(cambio('2'));
      pagina.alternarMetronomo();
      servicio.latido.set(14);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 15 de 15');
      servicio.latido.set(15);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Ventilá 2 veces');
    });

    it('si se cambia el escenario con el metrónomo andando, el ciclo vuelve a la compresión 1', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.elegirPaciente(cambio('pediatrico')); // 1 reanimador: 30:2
      pagina.alternarMetronomo();
      servicio.latido.set(20);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 21 de 30');
      pagina.elegirReanimadores(cambio('2')); // pasa a 15:2
      servicio.latido.set(21);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 1 de 15');
    });

    it('con 1 reanimador muestra pedir ayuda y la guía, y no el aviso de cambio', () => {
      let reloj = 0;
      pagina.ahora = () => reloj;
      pagina.alternarMetronomo();
      reloj = 121_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      const avisos = Array.from(fixture.nativeElement.querySelectorAll('.aviso-rcp')) as HTMLElement[];
      expect(avisos.map((a) => a.classList.contains('pedir-ayuda') || a.classList.contains('guia-ventilaciones'))).toEqual([true, true]);
      expect(fixture.nativeElement.querySelector('.aviso-rcp.cambio')).toBeNull();
    });

    it('con 2 o más avisa a los 2 minutos el control de ritmo y el cambio', () => {
      let reloj = 0;
      pagina.ahora = () => reloj;
      pagina.elegirReanimadores(cambio('2'));
      pagina.alternarMetronomo();
      reloj = 60_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.aviso-rcp')).toBeNull();
      expect(texto('.cronometro')).toContain('Próximo cambio en 01:00');
      reloj = 122_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      expect(texto('.aviso-rcp.cambio')).toContain('control de ritmo');
      expect(fixture.nativeElement.querySelector('.aviso-rcp.pedir-ayuda')).toBeNull();
    });

    it('cambiar entre escenarios con la misma relación no corta el ciclo', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo(); // adulto 1: 30:2
      servicio.latido.set(9);
      pagina.elegirReanimadores(cambio('2')); // adulto 2: sigue 30:2
      servicio.latido.set(10);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 11 de 30');
    });
  });
});
