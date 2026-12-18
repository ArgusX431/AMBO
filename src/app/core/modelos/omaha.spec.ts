import { describe, expect, it } from 'vitest';
import { ESCALA_CCE, CATEGORIAS_OMAHA, OBJETIVOS_OMAHA, DOMINIOS_OMAHA, MODIFICADORES_ALCANCE, MODIFICADORES_TIPO, PROBLEMAS_OMAHA } from './omaha';
import { CATEGORIAS_INTERVENCION, TipoDiagnostico, problemasDeEscala } from './lenguaje-enfermero.model';

describe('Omaha: 42 problemas (AMBO-270)', () => {
  it('trae los 42 problemas en los 4 dominios', () => {
    expect(PROBLEMAS_OMAHA.length).toBe(42);
    const cuenta = (d: string) => PROBLEMAS_OMAHA.filter((p) => p.dominio === d).length;
    expect([cuenta('ambiental'), cuenta('psicosocial'), cuenta('fisiologico'), cuenta('conductas')]).toEqual([4, 12, 18, 8]);
    expect(DOMINIOS_OMAHA.length).toBe(4);
  });

  it('ids y nombres únicos, con traducción y original', () => {
    expect(new Set(PROBLEMAS_OMAHA.map((p) => p.id)).size).toBe(42);
    expect(new Set(PROBLEMAS_OMAHA.map((p) => p.nombre)).size).toBe(42);
    for (const p of PROBLEMAS_OMAHA) {
      expect(p.nombre.trim(), p.id).not.toBe('');
      expect(p.nombre, p.id).not.toBe(p.original);
    }
  });

  it('incluye los modificadores de tipo y alcance', () => {
    const tipos: TipoDiagnostico[] = MODIFICADORES_TIPO.map((m) => m.id);
    expect(tipos.sort()).toEqual(['promocion', 'real', 'riesgo']);
    expect(MODIFICADORES_ALCANCE.map((m) => m.id)).toEqual(['individual', 'familiar', 'comunitario']);
  });
});

describe('Omaha: categorías y objetivos de intervención (AMBO-271)', () => {
  it('las 4 categorías coinciden con el modelo común', () => {
    expect(CATEGORIAS_OMAHA.map((c) => c.nombre)).toEqual([...CATEGORIAS_INTERVENCION]);
  });

  it('trae los 75 objetivos más "otro", traducidos y sin repetir', () => {
    expect(OBJETIVOS_OMAHA.length).toBe(76);
    expect(OBJETIVOS_OMAHA[OBJETIVOS_OMAHA.length - 1].original).toBe('other');
    expect(new Set(OBJETIVOS_OMAHA.map((o) => o.id)).size).toBe(76);
    expect(new Set(OBJETIVOS_OMAHA.map((o) => o.nombre)).size).toBe(76);
    for (const o of OBJETIVOS_OMAHA) expect(o.nombre.trim(), o.id).not.toBe('');
  });
});

describe('Omaha: escala Conocimiento, Conducta y Estado (AMBO-272)', () => {
  it('trae los 3 conceptos, cada uno del 1 al 5 con su original', () => {
    expect(ESCALA_CCE.map((e) => e.concepto)).toEqual(['conocimiento', 'conducta', 'estado']);
    for (const e of ESCALA_CCE) {
      expect(problemasDeEscala(e.niveles), e.concepto).toEqual([]);
      expect(e.originales.length, e.concepto).toBe(5);
      expect(new Set(e.niveles.map((n) => n.texto)).size, e.concepto).toBe(5);
    }
  });
});
