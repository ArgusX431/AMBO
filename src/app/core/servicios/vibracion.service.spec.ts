import { describe, it, expect, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { VibracionService } from './vibracion.service';

describe('VibracionService', () => {
  const original = (navigator as { vibrate?: unknown }).vibrate;
  afterEach(() => {
    Object.defineProperty(navigator, 'vibrate', { value: original, configurable: true, writable: true });
  });

  it('vibra si el navegador lo permite', () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true, writable: true });
    expect(TestBed.inject(VibracionService).vibrar(40)).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(40);
  });

  it('no falla si el navegador no puede vibrar', () => {
    Object.defineProperty(navigator, 'vibrate', { value: undefined, configurable: true, writable: true });
    const servicio = TestBed.inject(VibracionService);
    expect(servicio.disponible).toBe(false);
    expect(servicio.vibrar()).toBe(false);
  });
});
