import { describe, it, expect } from 'vitest';
import { bloquesPdfPae, nombreArchivoPae, paeAnonimo } from './pae-pdf';
import { Pae, nuevoItem } from './pae';
import { ESCALA_GENERICA } from './lenguaje-enfermero.model';
import { generarPdf, textoDePdf } from '../utilidades/pdf';

function pae(): Pae {
  const item = {
    ...nuevoItem('1', { id: 'd', sistema: 'NANDA', titulo: 'Dolor', tipo: 'real', dominio: '', relacionadoCon: ['cirugía'], manifestadoPor: ['EVA 7'] }, 'biblioteca'),
    resultado: { id: 'r', titulo: 'Control del dolor', indicadores: ['Refiere alivio'], escala: ESCALA_GENERICA },
    puntajeInicial: 2 as const,
    puntajeMeta: 4 as const,
    puntajeEvaluacion: 4 as const,
    intervenciones: [{ id: 'i', titulo: 'Manejo del dolor', actividades: ['Valorar con EVA'] }],
  };
  return {
    fichaId: 'f1',
    valoracion: {
      identificador: 'JPZ',
      edad: 70,
      unidadEdad: 'años',
      sexo: 'M',
      sector: 'Traumatología',
      cama: '14B',
      antecedentes: 'HTA',
      alergias: '',
      estudios: '',
      escalas: [{ id: 'e', fecha: '2026-12-21T08:00:00', escalaId: 'eva-dolor', titulo: 'EVA', puntaje: 7, maximo: 10, interpretacion: 'Intenso' }],
      datos: 'Refiere dolor en la herida',
    },
    items: [item],
    ejecucion: [
      { id: 'a', fecha: '2026-12-21T08:00:00', texto: 'Se coloca analgesia indicada', origen: 'registro' },
      { id: 'b', fecha: '2026-12-21T10:30:00', texto: 'Refiere alivio', origen: 'propia' },
    ],
  };
}

const texto = (p: Pae, anonimo: boolean) => textoDePdf(generarPdf(bloquesPdfPae(p, anonimo)));

describe('PDF del PAE y modo anónimo (AMBO-280, 281, 283 y 284)', () => {
  it('el PDF anónimo no filtra identificador, sector, cama ni fechas', () => {
    const t = texto(pae(), true);
    expect(t).toContain('Paciente A');
    for (const dato of ['JPZ', 'Traumatolog', '14B', '21/12']) expect(t).not.toContain(dato);
    expect(t).not.toContain('confidencial');
    expect(nombreArchivoPae(pae(), true)).toBe('pae-anonimo.pdf');
  });

  it('el PDF completo lleva el identificador y el aviso de confidencialidad', () => {
    const t = texto(pae(), false);
    expect(t).toContain('JPZ');
    expect(t).toContain('cama 14B');
    expect(t).toContain('confidencial');
    expect(nombreArchivoPae(pae(), false)).toBe('pae-jpz.pdf');
  });

  it('incluye diagnóstico, plan, ejecución y evaluación', () => {
    const b = bloquesPdfPae(pae(), true).map((x) => x.texto);
    expect(b).toContain('1. Dolor r/c cirugía m/p EVA 7');
    expect(b).toContain('Puntaje inicial: 2 · Sustancialmente comprometido · Meta: 4 · Levemente comprometido');
    expect(b.some((x) => x.includes('Se coloca analgesia indicada'))).toBe(true);
    expect(b.some((x) => x.startsWith('Dolor r/c cirugía m/p EVA 7. Evaluación: 4'))).toBe(true);
  });

  it('el caso de estudio no conserva el identificador ni las fechas', () => {
    const c = paeAnonimo(pae());
    const json = JSON.stringify(c);
    for (const dato of ['JPZ', 'Traumatología', '14B', '2026', 'f1']) expect(json).not.toContain(dato);
    expect(c.caso).toBe(true);
    expect(c.ejecucion.map((e) => e.texto)).toEqual(['+0 h 0 min · Se coloca analgesia indicada', '+2 h 30 min · Refiere alivio']);
    expect(c.items[0].puntajeEvaluacion).toBe(4);
  });
});
