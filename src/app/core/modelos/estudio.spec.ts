import { describe, expect, it } from 'vitest';
import flashcards from '../../../assets/estudio/flashcards.json';
import preguntas from '../../../assets/estudio/preguntas.json';
import { PaqueteFlashcards, PaquetePreguntas, filtrarFlashcards, problemasDeFlashcard, problemasDePregunta } from './estudio';

const tarjetas = (flashcards as unknown as PaqueteFlashcards).tarjetas;

describe('Estudio: flashcards (AMBO-310)', () => {
  it('cada tarjeta es válida y con id único', () => {
    expect(new Set(tarjetas.map((t) => t.id)).size).toBe(tarjetas.length);
    for (const t of tarjetas) expect(problemasDeFlashcard(t), t.id).toEqual([]);
  });

  it('filtra por tema y por rotación', () => {
    expect(filtrarFlashcards(tarjetas, 'Bioseguridad', null).every((t) => t.tema === 'Bioseguridad')).toBe(true);
    expect(filtrarFlashcards(tarjetas, null, 'Cirugía').every((t) => t.rotaciones.includes('Cirugía'))).toBe(true);
    expect(filtrarFlashcards(tarjetas, null, null).length).toBe(tarjetas.length);
  });
});


describe('Estudio: preguntas (AMBO-311)', () => {
  const lista = (preguntas as unknown as PaquetePreguntas).preguntas;

  it('cada pregunta es válida, con id único y explicación', () => {
    expect(new Set(lista.map((p) => p.id)).size).toBe(lista.length);
    for (const p of lista) expect(problemasDePregunta(p), p.id).toEqual([]);
  });

  it('marca preguntas mal armadas', () => {
    expect(problemasDePregunta({ id: 'x', tema: 'Otro', enunciado: '', opciones: ['a', 'a'], correcta: 5, explicacion: '' }).length).toBe(5);
  });
});
