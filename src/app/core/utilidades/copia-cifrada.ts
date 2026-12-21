/**
 * Copia de seguridad cifrada con una contraseña del usuario (AMBO-286 y 287).
 * AES-GCM de 256 bits con una clave derivada por PBKDF2-SHA256. Todo con la Web Crypto del teléfono.
 */
import { FilaCompleta } from '../datos/datos-locales.service';

export const FORMATO_COPIA = 'ambo-copia';
export const VERSION_COPIA = 1;
export const ITERACIONES = 310000;
export const MIN_CONTRASENA = 8;

/** Lo que va cifrado adentro del archivo. */
export interface ContenidoCopia {
  creada: string;
  registros: FilaCompleta[];
  /** Ajustes guardados en el teléfono (localStorage), sin datos de pacientes. */
  ajustes: Record<string, string>;
}

/** El archivo tal como se guarda. */
export interface ArchivoCopia {
  formato: typeof FORMATO_COPIA;
  version: number;
  kdf: { algoritmo: 'PBKDF2-SHA256'; iteraciones: number; sal: string };
  iv: string;
  datos: string;
}

export class ContrasenaIncorrectaError extends Error {
  constructor() {
    super('La contraseña no es la de esta copia, o el archivo está dañado.');
  }
}

export function problemasDeContrasena(contrasena: string, repetida: string): string[] {
  const p: string[] = [];
  if (contrasena.length < MIN_CONTRASENA) p.push(`La contraseña tiene que tener al menos ${MIN_CONTRASENA} caracteres.`);
  if (contrasena !== repetida) p.push('Las contraseñas no coinciden.');
  return p;
}

function aBase64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function deBase64(texto: string): Uint8Array<ArrayBuffer> {
  const s = atob(texto);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

function azar(n: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return bytes;
}

async function derivarClave(contrasena: string, sal: Uint8Array<ArrayBuffer>, iteraciones: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(contrasena), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sal, iterations: iteraciones, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** Cifra el contenido y devuelve el texto del archivo. */
export async function cifrarCopia(contenido: ContenidoCopia, contrasena: string, iteraciones = ITERACIONES): Promise<string> {
  const sal = azar(16);
  const iv = azar(12);
  const clave = await derivarClave(contrasena, sal, iteraciones);
  const plano = new TextEncoder().encode(JSON.stringify(contenido));
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, plano));
  const archivo: ArchivoCopia = {
    formato: FORMATO_COPIA,
    version: VERSION_COPIA,
    kdf: { algoritmo: 'PBKDF2-SHA256', iteraciones, sal: aBase64(sal) },
    iv: aBase64(iv),
    datos: aBase64(cifrado),
  };
  return JSON.stringify(archivo);
}

/** Lee el archivo; si no es una copia de Ambo, explica por qué. */
export function leerArchivoCopia(texto: string): ArchivoCopia {
  let a: Partial<ArchivoCopia>;
  try {
    a = JSON.parse(texto) as Partial<ArchivoCopia>;
  } catch {
    throw new Error('El archivo no es una copia de Ambo.');
  }
  if (a.formato !== FORMATO_COPIA || !a.kdf || !a.iv || !a.datos) throw new Error('El archivo no es una copia de Ambo.');
  if ((a.version ?? 0) > VERSION_COPIA) throw new Error('La copia es de una versión más nueva de Ambo. Actualizá la app.');
  return a as ArchivoCopia;
}

/** Descifra con la contraseña. Si no coincide, lanza ContrasenaIncorrectaError. */
export async function descifrarCopia(texto: string, contrasena: string): Promise<ContenidoCopia> {
  const a = leerArchivoCopia(texto);
  const clave = await derivarClave(contrasena, deBase64(a.kdf.sal), a.kdf.iteraciones);
  let plano: ArrayBuffer;
  try {
    plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(a.iv) }, clave, deBase64(a.datos));
  } catch {
    throw new ContrasenaIncorrectaError();
  }
  const contenido = JSON.parse(new TextDecoder().decode(plano)) as ContenidoCopia;
  if (!Array.isArray(contenido.registros)) throw new Error('La copia está incompleta.');
  return contenido;
}
