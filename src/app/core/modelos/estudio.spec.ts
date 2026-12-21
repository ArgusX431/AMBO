import { describe, expect, it } from 'vitest';
import flashcards from '../../../assets/estudio/flashcards.json';
import preguntas from '../../../assets/estudio/preguntas.json';
import {
  PaqueteFlashcards,
  PaquetePreguntas,
  armarExamen,
  filtrarFlashcards,
  formatoTiempo,
  mezclar,
  problemasDeFlashcard,
  problemasDePregunta,
  puntaje,
} from './estudio';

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

describe('Estudio: modo examen (AMBO-312)', () => {
  const lista = (preguntas as unknown as PaquetePreguntas).preguntas;

  it('mezcla sin perder ni repetir elementos', () => {
    const m = mezclar([1, 2, 3, 4, 5], () => 0.3);
    expect([...m].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('arma un examen del tema con la cantidad pedida como máximo', () => {
    expect(armarExamen(lista, null, 2).length).toBe(Math.min(2, lista.length));
    expect(armarExamen(lista, 'Bioseguridad', 50).every((p) => p.tema === 'Bioseguridad')).toBe(true);
  });

  it('calcula puntaje y formatea el tiempo', () => {
    expect(puntaje(2, 3)).toBe(67);
    expect(puntaje(0, 0)).toBe(0);
    expect(formatoTiempo(125)).toBe('2:05');
    expect(formatoTiempo(-3)).toBe('0:00');
  });
});
