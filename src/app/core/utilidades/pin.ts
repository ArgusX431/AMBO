/** PIN de uso diario (AMBO-106): nunca se guarda el PIN, solo un hash PBKDF2-SHA256 con sal al azar. */

export const PIN_VALIDO = /^\d{4,6}$/;
export const ITERACIONES_PIN = 100000;

export interface PinGuardado {
  sal: string;
  hash: string;
  iteraciones: number;
}

export function problemasDePin(pin: string, repetido: string): string[] {
  const p: string[] = [];
  if (!PIN_VALIDO.test(pin)) p.push('El PIN tiene que tener de 4 a 6 números.');
  else if (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) p.push('Elegí un PIN menos fácil de adivinar.');
  if (pin !== repetido) p.push('Los PIN no coinciden.');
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

async function derivar(pin: string, sal: Uint8Array<ArrayBuffer>, iteraciones: number): Promise<string> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sal, iterations: iteraciones, hash: 'SHA-256' }, base, 256);
  return aBase64(new Uint8Array(bits));
}

export async function crearPin(pin: string, iteraciones = ITERACIONES_PIN): Promise<PinGuardado> {
  const sal = new Uint8Array(16);
  crypto.getRandomValues(sal);
  return { sal: aBase64(sal), hash: await derivar(pin, sal, iteraciones), iteraciones };
}

export async function verificarPin(pin: string, guardado: PinGuardado): Promise<boolean> {
  if (!PIN_VALIDO.test(pin)) return false;
  const hash = await derivar(pin, deBase64(guardado.sal), guardado.iteraciones);
  // Comparación de largo fijo para no dar pistas por el tiempo.
  let distinto = hash.length ^ guardado.hash.length;
  for (let i = 0; i < hash.length; i++) distinto |= hash.charCodeAt(i) ^ guardado.hash.charCodeAt(i % guardado.hash.length);
  return distinto === 0;
}
