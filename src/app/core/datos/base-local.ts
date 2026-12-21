import { InjectionToken } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

/** Nombre y versión del esquema de la base local. */
export const NOMBRE_BASE = 'ambo';
export const VERSION_BASE = 1;

/** Migraciones del esquema, de la más vieja a la más nueva. Cada una lleva la base a `version`. */
export const MIGRACIONES: { version: number; sentencias: string[] }[] = [
  {
    version: 1,
    sentencias: [
      `CREATE TABLE IF NOT EXISTS registros (
        coleccion TEXT NOT NULL,
        id TEXT NOT NULL,
        datos TEXT NOT NULL,
        creado TEXT NOT NULL,
        actualizado TEXT NOT NULL,
        PRIMARY KEY (coleccion, id)
      );`,
      `CREATE INDEX IF NOT EXISTS idx_registros_coleccion ON registros (coleccion, actualizado);`,
    ],
  },
];

/** Lo que la app usa de una conexión abierta. */
export interface ConexionSqlite {
  execute(sentencias: string): Promise<unknown>;
  run(sentencia: string, valores?: unknown[]): Promise<unknown>;
  query(sentencia: string, valores?: unknown[]): Promise<{ values?: unknown[] }>;
  close(): Promise<void>;
}

/** Lo que la app usa del plugin. Se inyecta para poder probarlo sin teléfono. */
export interface MotorSqlite {
  /** true solo en Android o iOS: en el navegador no hay base cifrada. */
  esNativo(): boolean;
  secretoGuardado(): Promise<boolean>;
  guardarSecreto(clave: string): Promise<void>;
  agregarMigraciones(base: string, migraciones: { toVersion: number; statements: string[] }[]): Promise<void>;
  /** Abre (o recupera) la conexión cifrada con la clave guardada. */
  abrirCifrada(base: string, version: number): Promise<ConexionSqlite>;
}

/** Motor real sobre @capacitor-community/sqlite. */
export function motorCapacitor(): MotorSqlite {
  let sqlite: SQLiteConnection | null = null;
  const conexion = () => (sqlite ??= new SQLiteConnection(CapacitorSQLite));
  return {
    esNativo: () => Capacitor.isNativePlatform(),
    secretoGuardado: async () => (await conexion().isSecretStored()).result === true,
    guardarSecreto: (clave) => conexion().setEncryptionSecret(clave),
    agregarMigraciones: (base, migraciones) => conexion().addUpgradeStatement(base, migraciones),
    abrirCifrada: async (base, version) => {
      const c = conexion();
      const consistente = (await c.checkConnectionsConsistency()).result;
      const existe = (await c.isConnection(base, false)).result;
      const db = consistente && existe ? await c.retrieveConnection(base, false) : await c.createConnection(base, true, 'secret', version, false);
      await db.open();
      return db;
    },
  };
}

export const MOTOR_SQLITE = new InjectionToken<MotorSqlite>('MOTOR_SQLITE', { providedIn: 'root', factory: motorCapacitor });

/** Clave aleatoria de 32 bytes en hexadecimal. No sale del teléfono: la guarda el plugin. */
export function generarClave(aleatorio: (bytes: Uint8Array) => Uint8Array = (b) => crypto.getRandomValues(b)): string {
  return Array.from(aleatorio(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
}
