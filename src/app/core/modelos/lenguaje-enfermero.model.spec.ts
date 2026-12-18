import { describe, expect, it } from 'vitest';
import {
  CATEGORIAS_INTERVENCION,
  DiagnosticoEnfermero,
  ESCALA_GENERICA,
  PlanCuidados,
  enunciado,
  problemasDeDiagnostico,
  problemasDeEscala,
  problemasDePlan,
} from './lenguaje-enfermero.model';

const real: DiagnosticoEnfermero = {
  id: 'ej-real',
  sistema: 'NANDA',
  titulo: 'Dificultad para moverse en la cama',
  tipo: 'real',
  dominio: 'Actividad y reposo',
  relacionadoCon: ['dolor al cambiar de posición', 'debilidad muscular'],
  manifestadoPor: ['pide ayuda para girar'],
};

describe('Lenguaje enfermero: modelo común (AMBO-265)', () => {
  it('arma el enunciado real con r/c y m/p', () => {
    expect(enunciado(real)).toBe(
      'Dificultad para moverse en la cama r/c dolor al cambiar de posición y debilidad muscular m/p pide ayuda para girar',
    );
    expect(problemasDeDiagnostico(real)).toEqual([]);
  });

  it('arma el enunciado de riesgo sin m/p', () => {
    const riesgo: DiagnosticoEnfermero = { ...real, id: 'ej-riesgo', tipo: 'riesgo', titulo: 'Caída', manifestadoPor: [], relacionadoCon: ['mareos'] };
    expect(enunciado(riesgo)).toBe('Riesgo de caída r/c mareos');
    expect(problemasDeDiagnostico(riesgo)).toEqual([]);
    expect(problemasDeDiagnostico({ ...riesgo, manifestadoPor: ['algo'] }).length).toBe(1);
  });

  it('arma el enunciado de promoción con m/p', () => {
    const promo: DiagnosticoEnfermero = { ...real, id: 'ej-promo', tipo: 'promocion', titulo: 'Autocuidado de la herida', relacionadoCon: [], manifestadoPor: ['pide aprender a curarse'] };
    expect(enunciado(promo)).toBe('Disposición para mejorar autocuidado de la herida m/p pide aprender a curarse');
    expect(problemasDeDiagnostico(promo)).toEqual([]);
  });

  it('marca diagnósticos incompletos o con prefijo en el título', () => {
    expect(problemasDeDiagnostico({ ...real, relacionadoCon: [], manifestadoPor: [] }).length).toBe(2);
    expect(problemasDeDiagnostico({ ...real, tipo: 'riesgo', titulo: 'Riesgo de caída', manifestadoPor: [] })).toContain(
      'El título no lleva el prefijo: lo agrega el enunciado',
    );
  });

  it('la escala de resultado va del 1 al 5 sin huecos', () => {
    expect(problemasDeEscala(ESCALA_GENERICA)).toEqual([]);
    expect(problemasDeEscala(ESCALA_GENERICA.slice(0, 4)).length).toBe(1);
  });

  it('valida el plan: meta, intervenciones y categorías Omaha', () => {
    const plan: PlanCuidados = {
      diagnostico: real,
      resultado: { id: 'r1', titulo: 'Movilidad en la cama', indicadores: ['Gira solo'], escala: ESCALA_GENERICA },
      puntajeInicial: 2,
      puntajeMeta: 4,
      intervenciones: [{ id: 'i1', titulo: 'Ayuda para cambiar de posición', actividades: ['Enseñar a girar en bloque'] }],
    };
    expect(problemasDePlan(plan)).toEqual([]);
    expect(problemasDePlan({ ...plan, puntajeMeta: 1 }).length).toBe(1);
    expect(problemasDePlan({ ...plan, intervenciones: [] }).length).toBe(1);
    const omaha = { ...plan, diagnostico: { ...real, sistema: 'Omaha' as const } };
    expect(problemasDePlan(omaha)).toEqual(['i1: en Omaha cada intervención lleva categoría']);
    expect(problemasDePlan({ ...omaha, intervenciones: [{ ...plan.intervenciones[0], categoria: 'Vigilancia' }] })).toEqual([]);
    expect(CATEGORIAS_INTERVENCION.length).toBe(4);
  });
});
