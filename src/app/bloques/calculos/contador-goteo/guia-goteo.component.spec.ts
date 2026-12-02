import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuiaGoteoComponent } from './guia-goteo.component';
import { MetronomoSonidoService } from '../../../core/servicios/metronomo-sonido.service';
import { VibracionService } from '../../../core/servicios/vibracion.service';

describe('GuiaGoteoComponent', () => {
  let fixture: ComponentFixture<GuiaGoteoComponent>;
  let guia: GuiaGoteoComponent;
  let metronomo: MetronomoSonidoService;
  const pantalla = () => fixture.nativeElement as HTMLElement;
  const cambio = (value: string) => new CustomEvent('ionInput', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(GuiaGoteoComponent);
    fixture.componentRef.setInput('gotasIniciales', '21');
    guia = fixture.componentInstance;
    metronomo = fixture.debugElement.injector.get(MetronomoSonidoService);
    fixture.detectChanges();
  });

  afterEach(() => metronomo.detener());

  it('con 21 gotas/min indica una gota cada 2,86 s', () => {
    expect(pantalla().querySelector('.intervalo')?.textContent).toContain('2,86 s');
  });

  it('inicia el pulso al ritmo indicado, con su propio metrónomo (no el de RCP)', () => {
    guia.alternar();
    fixture.detectChanges();
    expect(metronomo.funcionando()).toBe(true);
    expect(metronomo.bpm()).toBe(21);
    expect(TestBed.inject(MetronomoSonidoService)).not.toBe(metronomo);
    expect(pantalla().querySelector('.zona-toque.guia')).toBeTruthy();
  });

  it('el sonido se puede apagar', () => {
    const iniciar = vi.spyOn(metronomo, 'iniciar');
    guia.alternarSonido(new CustomEvent('ionChange', { detail: { checked: false } }));
    guia.alternar();
    const tonoPara = iniciar.mock.calls[0][0]!;
    expect(tonoPara(0)).toBe('silencio');
  });

  it('cada pulso vibra, salvo que se apague la vibración', () => {
    const vibrar = vi.spyOn(TestBed.inject(VibracionService), 'vibrar').mockReturnValue(true);
    guia.alLatir();
    expect(vibrar).toHaveBeenCalledTimes(1);
    guia.alternarVibracion(new CustomEvent('ionChange', { detail: { checked: false } }));
    guia.alLatir();
    expect(vibrar).toHaveBeenCalledTimes(1);
  });

  it('cambiar las gotas con la guía andando cambia el ritmo', () => {
    guia.alternar();
    guia.cambiarGotas(cambio('30'));
    expect(metronomo.bpm()).toBe(30);
  });

  it('con un valor inválido no deja iniciar y muestra el error', () => {
    guia.cambiarGotas(cambio('300'));
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toContain('250');
    guia.alternar();
    expect(metronomo.funcionando()).toBe(false);
  });
});
