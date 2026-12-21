import { SERVICIOS_PRACTICA } from './practicas';

/** Estudio (AMBO-310 a 316): temas, rotaciones, flashcards y preguntas. */
export const TEMAS_ESTUDIO: readonly string[] = [
  'Bioseguridad',
  'Valoración y signos vitales',
  'Medicación y cálculos',
  'Emergencias',
  'Cuidados',
  'Materno infantil',
  'Legislación y ética',
];

/** Rotaciones: los servicios de la guía de prácticas. */
export const ROTACIONES_ESTUDIO: readonly string[] = SERVICIOS_PRACTICA.filter((s) => s !== 'Antes de empezar');

export interface Flashcard {
  id: string;
  tema: string;
  /** Servicios donde más sirve; vacío si es general. */
  rotaciones: string[];
  frente: string;
  dorso: string;
  /** De dónde sale: una pantalla de la app (ruta) o una página externa (url). */
  fuente: { texto: string; ruta?: string; url?: string };
}

export interface PaqueteFlashcards {
  version: number;
  fecha: string;
  autor: string;
  fuente: string;
  tarjetas: Flashcard[];
}

export function filtrarFlashcards(tarjetas: Flashcard[], tema: string | null, rotacion: string | null): Flashcard[] {
  return tarjetas.filter((t) => (!tema || t.tema === tema) && (!rotacion || t.rotaciones.includes(rotacion)));
}

export function problemasDeFlashcard(t: Flashcard): string[] {
  const p: string[] = [];
  if (!TEMAS_ESTUDIO.includes(t.tema)) p.push(`Tema desconocido: ${t.tema}`);
  for (const r of t.rotaciones) if (!ROTACIONES_ESTUDIO.includes(r)) p.push(`Rotación desconocida: ${r}`);
  if (!t.frente.trim() || !t.dorso.trim()) p.push('Falta el frente o el dorso');
  if (!t.fuente?.texto?.trim() || (!t.fuente.ruta && !t.fuente.url)) p.push('Falta la fuente');
  if (t.fuente?.url && !t.fuente.url.startsWith('https://')) p.push('La fuente externa tiene que ser https');
  return p;
}

export interface PreguntaEstudio {
  id: string;
  tema: string;
  /** Servicios donde más sirve; vacío o ausente si es general. */
  rotaciones?: string[];
  enunciado: string;
  opciones: string[];
  /** Índice de la opción correcta. */
  correcta: number;
  /** Por qué es la correcta (y por qué no las otras, si hace falta). */
  explicacion: string;
}

export interface PaquetePreguntas {
  version: number;
  fecha: string;
  autor: string;
  fuente: string;
  preguntas: PreguntaEstudio[];
}

export function problemasDePregunta(p: PreguntaEstudio): string[] {
  const r: string[] = [];
  if (!TEMAS_ESTUDIO.includes(p.tema)) r.push(`Tema desconocido: ${p.tema}`);
  for (const x of p.rotaciones ?? []) if (!ROTACIONES_ESTUDIO.includes(x)) r.push(`Rotación desconocida: ${x}`);
  if (p.opciones.length < 3 || p.opciones.length > 5) r.push('Entre 3 y 5 opciones');
  if (new Set(p.opciones.map((o) => o.trim().toLowerCase())).size !== p.opciones.length) r.push('Opciones repetidas');
  if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta >= p.opciones.length) r.push('La correcta no es una de las opciones');
  if (!p.enunciado.trim() || !p.explicacion.trim()) r.push('Falta el enunciado o la explicación');
  return r;
}

/** Segundos por pregunta en el modo examen. */
export const SEGUNDOS_POR_PREGUNTA = 60;

/** Mezcla una copia de la lista (Fisher-Yates). */
export function mezclar<T>(lista: readonly T[], azar: () => number = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Arma un examen: elige al azar hasta `cantidad` preguntas del tema (o de todos). */
export function armarExamen(preguntas: PreguntaEstudio[], tema: string | null, cantidad: number, azar: () => number = Math.random): PreguntaEstudio[] {
  const pool = tema ? preguntas.filter((p) => p.tema === tema) : preguntas;
  return mezclar(pool, azar).slice(0, Math.max(0, cantidad));
}

/** Puntaje sobre 100, redondeado. */
export function puntaje(aciertos: number, total: number): number {
  return total ? Math.round((aciertos / total) * 100) : 0;
}

/** Tiempo en formato m:ss. */
export function formatoTiempo(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export interface ProgresoTema {
  tema: string;
  tarjetas: number;
  sabidas: number;
  preguntas: number;
  respondidas: number;
  acertadas: number;
  /** Porcentaje de avance: tarjetas sabidas más preguntas acertadas sobre el total del tema. */
  avance: number;
}

/** Avance por tema a partir de las tarjetas sabidas y la última respuesta a cada pregunta. */
export function calcularProgreso(
  tarjetas: Flashcard[],
  preguntas: PreguntaEstudio[],
  sabidas: ReadonlySet<string>,
  respuestas: Readonly<Record<string, boolean>>,
): ProgresoTema[] {
  return TEMAS_ESTUDIO.map((tema) => {
    const ts = tarjetas.filter((t) => t.tema === tema);
    const ps = preguntas.filter((p) => p.tema === tema);
    const sab = ts.filter((t) => sabidas.has(t.id)).length;
    const resp = ps.filter((p) => p.id in respuestas).length;
    const ok = ps.filter((p) => respuestas[p.id] === true).length;
    const total = ts.length + ps.length;
    return { tema, tarjetas: ts.length, sabidas: sab, preguntas: ps.length, respondidas: resp, acertadas: ok, avance: total ? Math.round(((sab + ok) / total) * 100) : 0 };
  });
}
