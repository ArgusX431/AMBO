import { describe, expect, it } from 'vitest';
import flashcards from '../../../assets/estudio/flashcards.json';
import preguntas from '../../../assets/estudio/preguntas.json';
import {
  PaqueteFlashcards,
  PaquetePreguntas,
  armarExamen,
  calcularProgreso,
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

describe('Estudio: progreso (AMBO-313)', () => {
  it('calcula el avance por tema', () => {
    const tarjetas = [
      { id: 't1', tema: 'Bioseguridad', rotaciones: [], frente: 'a', dorso: 'b', fuente: { texto: 'f', ruta: '/estudio' } },
      { id: 't2', tema: 'Bioseguridad', rotaciones: [], frente: 'c', dorso: 'd', fuente: { texto: 'f', ruta: '/estudio' } },
    ];
    const pregs = [{ id: 'p1', tema: 'Bioseguridad', enunciado: 'e', opciones: ['a', 'b', 'c'], correcta: 0, explicacion: 'x' }];
    const filas = calcularProgreso(tarjetas, pregs, new Set(['t1']), { p1: true });
    const bio = filas.find((f) => f.tema === 'Bioseguridad')!;
    expect(bio).toMatchObject({ tarjetas: 2, sabidas: 1, preguntas: 1, respondidas: 1, acertadas: 1, avance: 67 });
    expect(filas.find((f) => f.tema === 'Emergencias')!.avance).toBe(0);
  });
});

describe('Estudio: preguntas parte 1 (AMBO-314)', () => {
  const lista = (preguntas as unknown as PaquetePreguntas).preguntas;

  it('al menos 5 preguntas de clínica, cirugía, guardia y terapia, todas con explicación', () => {
    for (const r of ['Clínica médica', 'Cirugía', 'Guardia', 'Terapia intensiva']) {
      expect(lista.filter((p) => p.rotaciones?.includes(r)).length, r).toBeGreaterThanOrEqual(5);
    }
    for (const p of lista) expect(p.explicacion.length, p.id).toBeGreaterThan(40);
  });

  it('sin dosis', () => {
    expect(JSON.stringify(lista)).not.toMatch(/\b\d+([.,]\d+)?\s*(mg|mcg|ml|ui|j|joules?)\b/i);
  });
});

describe('Estudio: preguntas parte 2 (AMBO-315)', () => {
  const lista = (preguntas as unknown as PaquetePreguntas).preguntas;

  it('al menos 5 preguntas de pediatría, neonatología, maternidad y salud mental', () => {
    for (const r of ['Pediatría', 'Neonatología', 'Maternidad', 'Salud mental']) {
      expect(lista.filter((p) => p.rotaciones?.includes(r)).length, r).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('Estudio: flashcards (AMBO-316)', () => {
  it('hay al menos 5 tarjetas por tema y cada una indica su fuente', () => {
    for (const tema of ['Bioseguridad', 'Valoración y signos vitales', 'Medicación y cálculos', 'Emergencias', 'Cuidados', 'Materno infantil', 'Legislación y ética']) {
      expect(tarjetas.filter((t) => t.tema === tema).length, tema).toBeGreaterThanOrEqual(5);
    }
    for (const t of tarjetas) expect(t.fuente.ruta || t.fuente.url, t.id).toBeTruthy();
  });

  it('marca tarjetas sin fuente', () => {
    expect(problemasDeFlashcard({ id: 'x', tema: 'Cuidados', rotaciones: [], frente: 'a', dorso: 'b', fuente: { texto: '' } })).toContain('Falta la fuente');
  });
});
