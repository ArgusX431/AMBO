import { describe, it, expect, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MetronomoSonidoService } from './metronomo-sonido.service';

describe('MetronomoSonidoService', () => {
  afterEach(() => {
    TestBed.inject(MetronomoSonidoService).detener();
    vi.useRealTimers();
  });

  it('sin audio en el navegador igual marca los latidos en pantalla', () => {
    vi.useFakeTimers();
    const servicio = TestBed.inject(MetronomoSonidoService);
    servicio.iniciar();
    expect(servicio.funcionando()).toBe(true);
    expect(servicio.conSonido).toBe(false); // jsdom no tiene Web Audio
    vi.advanceTimersByTime(60_000);
    // 110 por minuto: en un minuto tienen que haber sonado unos 110 latidos.
    expect(servicio.latido()).toBeGreaterThanOrEqual(108);
    expect(servicio.latido()).toBeLessThanOrEqual(111);
  });

  it('el ritmo se ajusta entre 100 y 120', () => {
    const servicio = TestBed.inject(MetronomoSonidoService);
    servicio.cambiarBpm(150);
    expect(servicio.bpm()).toBe(120);
    servicio.cambiarBpm(100);
    expect(servicio.bpm()).toBe(100);
  });

  it('detener corta los latidos', () => {
    vi.useFakeTimers();
    const servicio = TestBed.inject(MetronomoSonidoService);
    servicio.iniciar();
    vi.advanceTimersByTime(2_000);
    servicio.detener();
    const ultimo = servicio.latido();
    vi.advanceTimersByTime(5_000);
    expect(servicio.latido()).toBe(ultimo);
    expect(servicio.funcionando()).toBe(false);
  });

  it('con otros límites acepta ritmos fuera de 100 a 120', () => {
    const servicio = TestBed.inject(MetronomoSonidoService);
    servicio.usarLimites((n) => Math.max(1, Math.min(250, Math.round(n))));
    servicio.cambiarBpm(21);
    expect(servicio.bpm()).toBe(21);
  });

  it('en silencio sigue marcando los latidos (AMBO-86)', () => {
    vi.useFakeTimers();
    const servicio = TestBed.inject(MetronomoSonidoService);
    servicio.silencio.set(true);
    servicio.iniciar();
    vi.advanceTimersByTime(10_000);
    expect(servicio.latido()).toBeGreaterThanOrEqual(17);
    servicio.silencio.set(false);
  });
});
