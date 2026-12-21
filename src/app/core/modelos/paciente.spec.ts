import { describe, it, expect } from 'vitest';
import {
  compararUbicacion,
  datosVacios,
  ordenarRegistro,
  pareceDocumento,
  pareceNombreCompleto,
  problemasDeFicha,
  problemasDeIdentificador,
  resumenEdadSexo,
} from './paciente';

describe('Ficha del paciente: identificador mínimo (AMBO-247)', () => {
  it('acepta iniciales y alias cortos', () => {
    for (const id of ['J.P.', 'JP', 'Abuelo', 'Cama 12', 'M. G.']) expect(problemasDeIdentificador(id)).toEqual([]);
  });

  it('rechaza un DNI con o sin puntos', () => {
    expect(pareceDocumento('30.123.456')).toBe(true);
    expect(pareceDocumento('30123456')).toBe(true);
    expect(pareceDocumento('30 123 456')).toBe(true);
    expect(pareceDocumento('cama 12')).toBe(false);
    expect(problemasDeIdentificador('30123456').join(' ')).toContain('DNI');
  });

  it('rechaza un nombre completo', () => {
    expect(pareceNombreCompleto('Juan Pérez')).toBe(true);
    expect(pareceNombreCompleto('J. Pérez')).toBe(false);
    expect(problemasDeIdentificador('Ana Gómez').join(' ')).toContain('nombre completo');
  });

  it('pide el identificador y lo limita a 12 caracteres', () => {
    expect(problemasDeIdentificador('  ')[0]).toContain('Falta');
    expect(problemasDeIdentificador('abcdefghijklm').join(' ')).toContain('12');
  });

  it('pide sector y cama, y controla la edad', () => {
    const d = { ...datosVacios(), identificador: 'JP' };
    expect(problemasDeFicha(d)).toEqual(['Falta el sector.', 'Falta la cama.']);
    expect(problemasDeFicha({ ...d, sector: 'UTI', cama: '4', edad: -1 }).join(' ')).toContain('edad');
    expect(problemasDeFicha({ ...d, sector: 'UTI', cama: '4', edad: 70 })).toEqual([]);
  });

  it('no deja un documento escondido en las secciones (AMBO-248)', () => {
    const d = { ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' };
    d.secciones.notas = 'DNI 30.123.456';
    expect(problemasDeFicha(d)).toEqual(['En "Notas" hay un número que parece un documento: sacalo.']);
  });
});

describe('Ficha del paciente: utilidades', () => {
  it('resume edad y sexo en singular y plural', () => {
    expect(resumenEdadSexo({ edad: 1, unidadEdad: 'años', sexo: 'F' })).toBe('1 año · F');
    expect(resumenEdadSexo({ edad: 1, unidadEdad: 'meses', sexo: 'M' })).toBe('1 mes · M');
    expect(resumenEdadSexo({ edad: 3, unidadEdad: 'días', sexo: 'X' })).toBe('3 días · sexo sin dato');
    expect(resumenEdadSexo({ edad: null, unidadEdad: 'años', sexo: 'F' })).toBe('F');
  });

  it('ordena las notas por hora (AMBO-253)', () => {
    const notas = [
      { id: 'b', fecha: '2026-12-21T10:00:00.000Z', texto: 'b' },
      { id: 'a', fecha: '2026-12-21T08:00:00.000Z', texto: 'a' },
    ];
    expect(ordenarRegistro(notas).map((n) => n.id)).toEqual(['a', 'b']);
  });

  it('ordena por sector y cama con números naturales', () => {
    const lista = [
      { sector: 'UTI', cama: '10' },
      { sector: 'Clínica', cama: '3' },
      { sector: 'UTI', cama: '2' },
    ].sort(compararUbicacion);
    expect(lista.map((x) => `${x.sector} ${x.cama}`)).toEqual(['Clínica 3', 'UTI 2', 'UTI 10']);
  });
});
