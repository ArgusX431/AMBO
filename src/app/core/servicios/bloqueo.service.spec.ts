import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BloqueoService } from './bloqueo.service';
import { problemasDePin } from '../utilidades/pin';

describe('PIN y bloqueo por inactividad (AMBO-106 y 108)', () => {
  let reloj: number;

  beforeEach(() => {
    localStorage.clear();
    reloj = 1_000_000;
  });

  function servicio(): BloqueoService {
    const s = TestBed.inject(BloqueoService);
    s.ahora = () => reloj;
    return s;
  }

  it('valida el PIN nuevo', () => {
    expect(problemasDePin('12', '12')[0]).toContain('4 a 6');
    expect(problemasDePin('1111', '1111')[0]).toContain('menos fácil');
    expect(problemasDePin('1234', '1234')[0]).toContain('menos fácil');
    expect(problemasDePin('2580', '2581')).toEqual(['Los PIN no coinciden.']);
    expect(problemasDePin('2580', '2580')).toEqual([]);
  });

  it('guarda solo un hash con sal, nunca el PIN', async () => {
    const s = servicio();
    expect(await s.activar('2580', '2580')).toEqual([]);
    const guardado = localStorage.getItem('ambo.pin')!;
    expect(guardado).not.toContain('2580');
    expect(JSON.parse(guardado)).toEqual(expect.objectContaining({ iteraciones: 100000 }));
    expect(s.configurado()).toBe(true);
  });

  it('con PIN, la app arranca bloqueada y se desbloquea con el PIN', async () => {
    await servicio().activar('2580', '2580');
    TestBed.resetTestingModule();
    const s = servicio();
    expect(s.bloqueado()).toBe(true);
    expect(await s.desbloquear('0000')).toBe('incorrecto');
    expect(s.bloqueado()).toBe(true);
    expect(await s.desbloquear('2580')).toBe('ok');
    expect(s.bloqueado()).toBe(false);
  });

  it('después de 5 errores hay que esperar', async () => {
    const s = servicio();
    await s.activar('2580', '2580');
    s.bloquear();
    for (let i = 0; i < 4; i++) expect(await s.desbloquear('0000')).toBe('incorrecto');
    expect(await s.desbloquear('0000')).toBe('esperar');
    expect(await s.desbloquear('2580')).toBe('esperar');
    reloj += 31_000;
    expect(await s.desbloquear('2580')).toBe('ok');
  });

  it('se bloquea después del tiempo sin uso elegido', async () => {
    const s = servicio();
    await s.activar('2580', '2580');
    s.cambiarMinutos(5);
    s.registrarActividad();
    reloj += 4 * 60_000;
    expect(s.revisar()).toBe(false);
    s.registrarActividad();
    reloj += 5 * 60_000;
    expect(s.revisar()).toBe(true);
    expect(s.bloqueado()).toBe(true);
    expect(localStorage.getItem('ambo.bloqueo-minutos')).toBe('5');
  });

  it('"solo al abrir la app" no bloquea por inactividad, y sin PIN nunca bloquea', async () => {
    const s = servicio();
    s.registrarActividad();
    reloj += 60 * 60_000;
    expect(s.revisar()).toBe(false);
    await s.activar('2580', '2580');
    s.cambiarMinutos(0);
    reloj += 60 * 60_000;
    expect(s.revisar()).toBe(false);
  });

  it('desactivar pide el PIN actual', async () => {
    const s = servicio();
    await s.activar('2580', '2580');
    expect(await s.desactivar('1111')).toBe(false);
    expect(await s.desactivar('2580')).toBe(true);
    expect(s.configurado()).toBe(false);
    expect(localStorage.getItem('ambo.pin')).toBeNull();
  });
});
