import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BaseLocalService } from './base-local.service';
import { ConexionSqlite, MIGRACIONES, MOTOR_SQLITE, MotorSqlite, VERSION_BASE, generarClave } from './base-local';

function conexionFalsa(): ConexionSqlite {
  return { execute: vi.fn(async () => ({})), run: vi.fn(async () => ({})), query: vi.fn(async () => ({ values: [] })), close: vi.fn(async () => {}) };
}

function motorFalso(nativo: boolean, secreto: boolean): MotorSqlite & { db: ConexionSqlite } {
  const db = conexionFalsa();
  return {
    db,
    esNativo: () => nativo,
    secretoGuardado: vi.fn(async () => secreto),
    guardarSecreto: vi.fn(async () => {}),
    agregarMigraciones: vi.fn(async () => {}),
    abrirCifrada: vi.fn(async () => db),
  };
}

function servicio(motor: MotorSqlite): BaseLocalService {
  TestBed.configureTestingModule({ providers: [{ provide: MOTOR_SQLITE, useValue: motor }] });
  return TestBed.inject(BaseLocalService);
}

describe('BaseLocalService (AMBO-26)', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('en el primer inicio genera la clave, la guarda y abre la base cifrada', async () => {
    const motor = motorFalso(true, false);
    const db = await servicio(motor).abrir();
    expect(motor.guardarSecreto).toHaveBeenCalledTimes(1);
    const clave = (motor.guardarSecreto as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    expect(clave).toMatch(/^[0-9a-f]{64}$/);
    expect(motor.abrirCifrada).toHaveBeenCalledWith('ambo', VERSION_BASE);
    expect(motor.db.execute).toHaveBeenCalledWith(expect.stringContaining('CREATE TABLE IF NOT EXISTS registros'));
    expect(db).toBe(motor.db);
  });

  it('si la clave ya está guardada no la vuelve a generar', async () => {
    const motor = motorFalso(true, true);
    await servicio(motor).abrir();
    expect(motor.guardarSecreto).not.toHaveBeenCalled();
  });

  it('abre una sola vez aunque se pida varias', async () => {
    const motor = motorFalso(true, true);
    const s = servicio(motor);
    await Promise.all([s.abrir(), s.abrir()]);
    expect(motor.abrirCifrada).toHaveBeenCalledTimes(1);
  });

  it('en el navegador no abre nada', async () => {
    const motor = motorFalso(false, false);
    const s = servicio(motor);
    expect(s.disponible).toBe(false);
    expect(await s.abrir()).toBeNull();
    expect(motor.abrirCifrada).not.toHaveBeenCalled();
  });

  it('si falla se puede reintentar', async () => {
    const motor = motorFalso(true, true);
    (motor.abrirCifrada as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('x'));
    const s = servicio(motor);
    await expect(s.abrir()).rejects.toThrow('x');
    expect(await s.abrir()).toBe(motor.db);
  });

  it('registra las migraciones y genera claves distintas', async () => {
    const motor = motorFalso(true, true);
    await servicio(motor).abrir();
    expect(motor.agregarMigraciones).toHaveBeenCalledWith('ambo', [{ toVersion: 1, statements: MIGRACIONES[0].sentencias }]);
    expect(generarClave()).not.toBe(generarClave());
  });
});
