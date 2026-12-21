import { describe, it, expect } from 'vitest';
import { FichaPaciente, datosVacios } from './paciente';
import { valoracionDesdeCaso, candidatosEjecucion, nuevoItem, problemasDeItem, textoNivel, textoSistema, tituloPae, valoracionDesdeFicha, valoracionVacia } from './pae';
import { ESCALA_GENERICA } from './lenguaje-enfermero.model';

function ficha(): FichaPaciente {
  const f: FichaPaciente = {
    ...datosVacios(),
    identificador: 'JP',
    edad: 70,
    sexo: 'M',
    sector: 'UTI',
    cama: '4',
    estado: 'activa',
    registro: [
      { id: 'n2', fecha: '2026-12-21T12:00:00', texto: 'Refiere dolor' },
      { id: 'n1', fecha: '2026-12-21T08:00:00', texto: 'Ingresa' },
    ],
    escalas: [
      { id: 'e1', fecha: '2026-12-21T08:00:00', escalaId: 'eva-dolor', titulo: 'EVA', puntaje: 7, maximo: 10, interpretacion: 'Intenso' },
      { id: 'e2', fecha: '2026-12-21T12:00:00', escalaId: 'eva-dolor', titulo: 'EVA', puntaje: 3, maximo: 10, interpretacion: 'Leve' },
    ],
    balances: [{ id: 'b1', fecha: '2026-12-21T10:00:00', ingresos: 2000, egresos: 1500, texto: '+500 ml' }],
  };
  f.secciones.antecedentes = 'HTA';
  f.secciones.alergias = 'Penicilina';
  return f;
}

const diag = { id: 'd', sistema: 'NANDA' as const, titulo: 'Dolor', tipo: 'real' as const, dominio: '', relacionadoCon: ['cirugía'], manifestadoPor: ['refiere dolor'] };

describe('Constructor de PAE (AMBO-276 a 279)', () => {
  it('precarga la valoración desde la ficha sin reescribir (AMBO-276)', () => {
    const v = valoracionDesdeFicha(ficha(), 'Lo que escribí');
    expect(v.identificador).toBe('JP');
    expect(v.antecedentes).toBe('HTA');
    expect(v.alergias).toBe('Penicilina');
    expect(v.escalas.map((e) => e.puntaje)).toEqual([3]);
    expect(v.datos).toBe('Lo que escribí');
    expect(valoracionVacia().escalas).toEqual([]);
  });

  it('indica el sistema usado (AMBO-277)', () => {
    expect(textoSistema(nuevoItem('1', diag, 'biblioteca'))).toContain('biblioteca personal');
    expect(textoSistema(nuevoItem('1', { ...diag, sistema: 'Omaha' }, 'omaha'))).toBe('Sistema: Omaha');
  });

  it('pide resultado, puntajes e intervenciones para completar el plan (AMBO-278)', () => {
    const item = nuevoItem('1', diag, 'biblioteca');
    expect(problemasDeItem(item)).toEqual(['Elegí un resultado', 'Falta el puntaje inicial', 'Falta el puntaje meta', 'Elegí al menos una intervención']);
    const completo = {
      ...item,
      resultado: { id: 'r', titulo: 'Control del dolor', indicadores: ['a'], escala: ESCALA_GENERICA },
      puntajeInicial: 2 as const,
      puntajeMeta: 4 as const,
      intervenciones: [{ id: 'i', titulo: 'Manejo del dolor', actividades: ['a'] }],
    };
    expect(problemasDeItem(completo)).toEqual([]);
    expect(problemasDeItem({ ...completo, puntajeMeta: 1 })).toContain('La meta no puede ser menor que el puntaje inicial');
    expect(problemasDeItem({ ...completo, diagnostico: { ...diag, sistema: 'Omaha' } })).toContain('En Omaha cada intervención lleva categoría');
  });

  it('toma notas del registro y balances para la ejecución (AMBO-279)', () => {
    expect(candidatosEjecucion(ficha()).map((c) => `${c.origen}: ${c.texto}`)).toEqual([
      'registro: Ingresa',
      'balance: Balance +500 ml (ingresos 2000 ml, egresos 1500 ml)',
      'registro: Refiere dolor',
    ]);
  });

  it('muestra los niveles con su texto', () => {
    const r = { id: 'r', titulo: 'x', indicadores: [], escala: ESCALA_GENERICA };
    expect(textoNivel(r, 3)).toBe('3 · Moderadamente comprometido');
    expect(textoNivel(r, null)).toBe('—');
  });

  it('el título anónimo no lleva el identificador', () => {
    const p = { fichaId: null, valoracion: valoracionDesdeFicha(ficha()), items: [nuevoItem('1', diag, 'biblioteca')], ejecucion: [] };
    expect(tituloPae(p)).toBe('JP · Dolor r/c cirugía m/p refiere dolor');
    expect(tituloPae(p, true)).toBe('Paciente A · Dolor r/c cirugía m/p refiere dolor');
  });
});

describe('PAE desde un caso ficticio (AMBO-308)', () => {
  it('precarga solo la situación y qué valorar', () => {
    const v = valoracionDesdeCaso({
      titulo: 'Caso',
      cuerpo: [
        { titulo: 'Situación', puntos: ['Ingresa por dolor.'] },
        { titulo: 'Qué valorar', puntos: ['Dolor con EVA.', 'Signos vitales.'] },
        { titulo: 'Problemas de enfermería', puntos: ['La respuesta'] },
      ],
    });
    expect(v.datos).toBe('Situación:\n- Ingresa por dolor.\n\nQué valorar:\n- Dolor con EVA.\n- Signos vitales.');
    expect(v.datos).not.toContain('La respuesta');
    expect(v.identificador).toBe('');
  });
});
