import { describe, expect, it } from 'vitest';
import glosario from '../../../assets/glosario/glosario.json';
import { PaqueteGlosario, buscarGlosario, problemasDeTermino } from './glosario';

const paquete = glosario as unknown as PaqueteGlosario;

describe('Glosario (AMBO-318)', () => {
  it('cada entrada está bien formada y con id único', () => {
    expect(new Set(paquete.terminos.map((t) => t.id)).size).toBe(paquete.terminos.length);
    for (const t of paquete.terminos) expect(problemasDeTermino(t), t.id).toEqual([]);
  });

  it('busca por sigla y por significado, sin tildes', () => {
    expect(buscarGlosario(paquete.terminos, 'npo', null).map((t) => t.id)).toEqual(['abr-npo']);
    expect(buscarGlosario(paquete.terminos, 'cardiaca', null).map((t) => t.id)).toContain('abr-fc');
    expect(buscarGlosario(paquete.terminos, 'inflamacion', null).map((t) => t.id)).toContain('suf-itis');
  });

  it('busca prefijos y sufijos con o sin guion y filtra por tipo', () => {
    expect(buscarGlosario(paquete.terminos, 'itis', null).map((t) => t.id)).toContain('suf-itis');
    expect(buscarGlosario(paquete.terminos, 'hiper-', null).map((t) => t.id)).toContain('pre-hiper');
    expect(buscarGlosario(paquete.terminos, '', 'prefijo').every((t) => t.tipo === 'prefijo')).toBe(true);
  });

  it('marca prefijos sin guion o sin ejemplo', () => {
    expect(problemasDeTermino({ id: 'x', tipo: 'prefijo', termino: 'hiper', significado: 'Exceso' }).length).toBe(2);
  });

  it('AMBO-319: lista de abreviaturas hospitalarias con avisos en las ambiguas y las que conviene evitar', () => {
    const abreviaturas = paquete.terminos.filter((t) => t.tipo === 'abreviatura');
    expect(abreviaturas.length).toBeGreaterThanOrEqual(80);
    for (const sigla of ['PCR', 'IRA', 'SC', 'SL', 'U', 'UI', 'cc', 'µg']) {
      const t = abreviaturas.find((a) => a.termino === sigla);
      expect(t?.nota, sigla).toBeTruthy();
    }
    expect(abreviaturas.filter((a) => a.termino === 'SV').length).toBe(2);
    expect(paquete.enlaces.length).toBeGreaterThan(0);
  });

  it('AMBO-320: prefijos y sufijos médicos, cada uno con su ejemplo', () => {
    const prefijos = paquete.terminos.filter((t) => t.tipo === 'prefijo');
    const sufijos = paquete.terminos.filter((t) => t.tipo === 'sufijo');
    expect(prefijos.length).toBeGreaterThanOrEqual(30);
    expect(sufijos.length).toBeGreaterThanOrEqual(25);
    expect(new Set(paquete.terminos.filter((t) => t.tipo !== 'abreviatura').map((t) => t.termino)).size).toBe(prefijos.length + sufijos.length);
    expect(buscarGlosario(paquete.terminos, 'ectomia', null).map((t) => t.termino)).toContain('-ectomía');
  });
});
