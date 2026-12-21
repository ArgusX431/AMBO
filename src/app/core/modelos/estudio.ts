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
  return p;
}
