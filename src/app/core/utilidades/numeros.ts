/**
 * Lectura y formato de números como se escriben en Argentina: coma decimal.
 * También se acepta punto decimal ("0.5"), pero se rechaza el punto de miles ("1.000"),
 * porque en una dosis o un volumen la confusión entre 1000 y 1 es peligrosa.
 */

export type Lectura = { valor: number } | { error: string };

const NUMERO = /^-?(\d+([.,]\d*)?|[.,]\d+)$/;
const PUNTO_DE_MILES = /^-?[1-9]\d{0,2}(\.\d{3})+$/;

/** Lee un número escrito por el usuario. Devuelve null si está vacío o no es un número. */
export function leerNumero(texto: string | null | undefined): number | null {
  const limpio = (texto ?? '').trim().replace(/\s/g, '');
  if (!NUMERO.test(limpio) || PUNTO_DE_MILES.test(limpio)) return null;
  return Number(limpio.replace(',', '.'));
}

/** Lee un número que tiene que ser mayor que cero, con mensajes de error para la pantalla. */
export function leerPositivo(texto: string | null | undefined, etiqueta: string): Lectura {
  const limpio = (texto ?? '').trim();
  if (limpio === '') return { error: `Completá ${etiqueta}.` };
  if (PUNTO_DE_MILES.test(limpio.replace(/\s/g, ''))) {
    return { error: 'Usá la coma para los decimales y no pongas punto de miles (ej.: 1000 o 1,5).' };
  }
  const valor = leerNumero(limpio);
  if (valor === null) return { error: `${mayuscula(etiqueta)}: escribí solo un número.` };
  if (valor <= 0) return { error: `${mayuscula(etiqueta)} tiene que ser mayor que cero.` };
  return { valor };
}

/** Formatea con coma decimal y hasta `decimales` decimales (sin ceros de más). */
export function formatearNumero(valor: number, decimales = 2): string {
  return valor.toLocaleString('es-AR', { maximumFractionDigits: decimales, useGrouping: false });
}

/** Redondeo comercial (0,5 sube), sin los errores de coma flotante de Math.round con decimales. */
export function redondear(valor: number, decimales = 0): number {
  const factor = 10 ** decimales;
  return Math.round((valor + Number.EPSILON) * factor) / factor;
}

function mayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
