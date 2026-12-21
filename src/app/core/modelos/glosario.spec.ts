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
});
