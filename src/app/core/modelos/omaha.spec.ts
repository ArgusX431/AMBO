import { describe, expect, it } from 'vitest';
import { DOMINIOS_OMAHA, MODIFICADORES_ALCANCE, MODIFICADORES_TIPO, PROBLEMAS_OMAHA } from './omaha';
import { TipoDiagnostico } from './lenguaje-enfermero.model';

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
