import { describe, expect, it } from 'vitest';
import flashcards from '../../../assets/estudio/flashcards.json';
import { PaqueteFlashcards, filtrarFlashcards, problemasDeFlashcard } from './estudio';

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
