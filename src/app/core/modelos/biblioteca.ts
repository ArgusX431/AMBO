/**
 * Biblioteca personal de lenguaje enfermero (AMBO-266 a 269). Cada usuario carga sus diagnósticos,
 * resultados e intervenciones desde su propio material, y los relaciona para reusarlos en nuevos PAE.
 * Todo queda solo en el teléfono, en la base cifrada.
 */
import {
  DiagnosticoEnfermero,
  ESCALA_GENERICA,
  IntervencionEnfermera,
  NivelResultado,
  ResultadoEnfermero,
  problemasDeDiagnostico,
  problemasDeEscala,
} from './lenguaje-enfermero.model';

export type TipoBiblioteca = 'diagnostico' | 'resultado' | 'intervencion';

export const TIPOS_BIBLIOTECA: { id: TipoBiblioteca; titulo: string; singular: string; nuevo: string; vacio: string }[] = [
  { id: 'diagnostico', titulo: 'Diagnósticos', singular: 'diagnóstico', nuevo: 'Nuevo diagnóstico', vacio: 'Todavía no cargaste ningún diagnóstico.' },
  { id: 'resultado', titulo: 'Resultados', singular: 'resultado', nuevo: 'Nuevo resultado', vacio: 'Todavía no cargaste ningún resultado.' },
  { id: 'intervencion', titulo: 'Intervenciones', singular: 'intervención', nuevo: 'Nueva intervención', vacio: 'Todavía no cargaste ninguna intervención.' },
];

export const COLECCIONES_BIBLIOTECA: Record<TipoBiblioteca | 'relacion', string> = {
  diagnostico: 'biblioteca-diagnosticos',
  resultado: 'biblioteca-resultados',
  intervencion: 'biblioteca-intervenciones',
  relacion: 'biblioteca-relaciones',
};

/** Resultados e intervenciones relacionados con un diagnóstico (AMBO-269). Se guarda con el id del diagnóstico. */
export interface RelacionBiblioteca {
  resultados: string[];
  intervenciones: string[];
}

export type DatosDiagnostico = Omit<DiagnosticoEnfermero, 'id'>;
export type DatosResultado = Omit<ResultadoEnfermero, 'id'>;
export type DatosIntervencion = Omit<IntervencionEnfermera, 'id'>;

export function diagnosticoVacio(): DatosDiagnostico {
  return { sistema: 'NANDA', titulo: '', tipo: 'real', dominio: '', relacionadoCon: [], manifestadoPor: [] };
}

export function resultadoVacio(): DatosResultado {
  return { titulo: '', indicadores: [], escala: ESCALA_GENERICA.map((n) => ({ ...n })) };
}

export function intervencionVacia(): DatosIntervencion {
  return { titulo: '', actividades: [] };
}

export function problemasDeDiagnosticoPropio(d: DatosDiagnostico): string[] {
  return problemasDeDiagnostico({ ...d, id: 'propio' });
}

export function problemasDeResultado(r: DatosResultado): string[] {
  const p: string[] = [];
  if (!r.titulo.trim()) p.push('Falta el título');
  if (!r.indicadores.length) p.push('Cargá al menos un indicador');
  return [...p, ...problemasDeEscala(r.escala as NivelResultado[])];
}

export function problemasDeIntervencion(i: DatosIntervencion): string[] {
  const p: string[] = [];
  if (!i.titulo.trim()) p.push('Falta el título');
  if (!i.actividades.length) p.push('Cargá al menos una actividad');
  return p;
}

/** Saca de la relación los ids que ya no existen. */
export function limpiarRelacion(r: RelacionBiblioteca, resultados: string[], intervenciones: string[]): RelacionBiblioteca {
  return {
    resultados: r.resultados.filter((id) => resultados.includes(id)),
    intervenciones: r.intervenciones.filter((id) => intervenciones.includes(id)),
  };
}

/** Ordena por título sin importar mayúsculas ni tildes. */
export function porTitulo<T extends { titulo: string }>(a: T, b: T): number {
  return a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' });
}
