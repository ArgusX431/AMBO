import { normalizar } from '../utilidades/filtrar-fichas';

/** Glosario (AMBO-318): abreviaturas hospitalarias, prefijos y sufijos médicos. */
export type TipoTermino = 'abreviatura' | 'prefijo' | 'sufijo';

export const TIPOS_TERMINO: { id: TipoTermino; nombre: string }[] = [
  { id: 'abreviatura', nombre: 'Abreviaturas' },
  { id: 'prefijo', nombre: 'Prefijos' },
  { id: 'sufijo', nombre: 'Sufijos' },
];

export interface TerminoGlosario {
  id: string;
  tipo: TipoTermino;
  /** La sigla, el prefijo (con guion al final) o el sufijo (con guion al principio). */
  termino: string;
  significado: string;
  /** Ejemplo de uso, sobre todo para prefijos y sufijos. */
  ejemplo?: string;
  /** Aviso, por ejemplo si la sigla puede confundirse. */
  nota?: string;
}

export interface PaqueteGlosario {
  version: number;
  fecha: string;
  autor: string;
  fuente: string;
  enlaces: { texto: string; url: string }[];
  terminos: TerminoGlosario[];
}

/** Busca por término o por significado (sin tildes ni mayúsculas) y, si se elige, por tipo. Ordena alfabéticamente. */
export function buscarGlosario(terminos: TerminoGlosario[], texto: string, tipo: TipoTermino | null): TerminoGlosario[] {
  const t = normalizar(texto).replace(/-/g, '');
  return terminos
    .filter((x) => !tipo || x.tipo === tipo)
    .filter((x) => !t || normalizar(x.termino).replace(/-/g, '').includes(t) || normalizar(x.significado).includes(t))
    .sort((a, b) => normalizar(a.termino).replace(/-/g, '').localeCompare(normalizar(b.termino).replace(/-/g, '')));
}

/** Problemas de forma de una entrada; lista vacía si está bien. */
export function problemasDeTermino(x: TerminoGlosario): string[] {
  const p: string[] = [];
  if (!x.termino.trim() || !x.significado.trim()) p.push('Falta el término o el significado');
  if (x.tipo === 'prefijo' && !x.termino.endsWith('-')) p.push('Un prefijo termina con guion (hiper-)');
  if (x.tipo === 'sufijo' && !x.termino.startsWith('-')) p.push('Un sufijo empieza con guion (-itis)');
  if (x.tipo !== 'abreviatura' && !x.ejemplo) p.push('Prefijos y sufijos llevan un ejemplo');
  return p;
}
