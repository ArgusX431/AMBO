import { Injectable, inject } from '@angular/core';
import { ConexionSqlite, MIGRACIONES, MOTOR_SQLITE, NOMBRE_BASE, VERSION_BASE, generarClave } from './base-local';

/**
 * Abre la base local cifrada (AMBO-26). En el primer inicio genera una clave al azar, la guarda en
 * el almacenamiento seguro del sistema y crea la base cifrada con SQLCipher. En el navegador no hay
 * base: `abrir()` devuelve null y las pantallas que la usan muestran que no está disponible.
 */
@Injectable({ providedIn: 'root' })
export class BaseLocalService {
  private readonly motor = inject(MOTOR_SQLITE);
  private apertura?: Promise<ConexionSqlite | null>;

  get disponible(): boolean {
    return this.motor.esNativo();
  }

  abrir(): Promise<ConexionSqlite | null> {
    this.apertura ??= this.abrirPorPrimeraVez().catch((error) => {
      this.apertura = undefined; // que se pueda reintentar
      throw error;
    });
    return this.apertura;
  }

  private async abrirPorPrimeraVez(): Promise<ConexionSqlite | null> {
    if (!this.motor.esNativo()) return null;
    if (!(await this.motor.secretoGuardado())) {
      await this.motor.guardarSecreto(generarClave());
    }
    await this.motor.agregarMigraciones(
      NOMBRE_BASE,
      MIGRACIONES.map((m) => ({ toVersion: m.version, statements: m.sentencias })),
    );
    const db = await this.motor.abrirCifrada(NOMBRE_BASE, VERSION_BASE);
    // La primera versión se crea directo (las migraciones solo corren al subir de versión).
    await db.execute(MIGRACIONES[0].sentencias.join('\n'));
    return db;
  }
}
