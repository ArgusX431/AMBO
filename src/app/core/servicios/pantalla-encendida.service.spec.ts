import { describe, it, expect, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PantallaEncendidaService } from './pantalla-encendida.service';

describe('PantallaEncendidaService (AMBO-87)', () => {
  const original = (navigator as { wakeLock?: unknown }).wakeLock;
  afterEach(() => {
    Object.defineProperty(navigator, 'wakeLock', { value: original, configurable: true, writable: true });
  });

  function simularApi() {
    const soltar: Array<() => void> = [];
    const release = vi.fn(async () => undefined);
    const request = vi.fn(async () => ({
      release,
      addEventListener: (_tipo: string, fn: () => void) => soltar.push(fn),
    }));
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true, writable: true });
    return { request, release, soltar };
  }

  it('mantiene la pantalla encendida y la libera al terminar', async () => {
    const { request, release } = simularApi();
    const servicio = TestBed.inject(PantallaEncendidaService);
    expect(await servicio.mantener()).toBe(true);
    expect(request).toHaveBeenCalledWith('screen');
    expect(servicio.activa()).toBe(true);
    await servicio.liberar();
    expect(release).toHaveBeenCalled();
    expect(servicio.activa()).toBe(false);
  });

  it('si el sistema la suelta al pasar a segundo plano, la vuelve a pedir al volver', async () => {
    const { request, soltar } = simularApi();
    const servicio = TestBed.inject(PantallaEncendidaService);
    await servicio.mantener();
    soltar.forEach((fn) => fn());
    expect(servicio.activa()).toBe(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.waitFor(() => expect(servicio.activa()).toBe(true));
    expect(request).toHaveBeenCalledTimes(2);
    await servicio.liberar();
  });

  it('sin la API del navegador no falla y avisa que no está disponible', async () => {
    Object.defineProperty(navigator, 'wakeLock', { value: undefined, configurable: true, writable: true });
    const servicio = TestBed.inject(PantallaEncendidaService);
    expect(servicio.disponible).toBe(false);
    expect(await servicio.mantener()).toBe(false);
    expect(servicio.activa()).toBe(false);
    await servicio.liberar();
  });

  it('si el dispositivo rechaza el pedido, no falla', async () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: vi.fn(async () => Promise.reject(new Error('no'))) },
      configurable: true,
      writable: true,
    });
    const servicio = TestBed.inject(PantallaEncendidaService);
    expect(await servicio.mantener()).toBe(false);
    await servicio.liberar();
  });
});
