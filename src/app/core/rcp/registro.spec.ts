import { describe, it, expect } from 'vitest';
import { RegistroRcp, describirEvento, formatearHora } from './registro';

const las = (h: number, m: number, s: number) => new Date(2026, 11, 1, h, m, s).getTime();

describe('RegistroRcp', () => {
  it('cada evento queda con su hora y el tiempo desde el inicio', () => {
    const registro = new RegistroRcp();
    registro.iniciar(las(10, 5, 3));
    registro.anotar('ritmo', las(10, 7, 3));
    registro.anotar('descarga', las(10, 7, 20));
    expect(registro.eventos.map(describirEvento)).toEqual([
      '10:05:03 (00:00) Inicio de RCP',
      '10:07:03 (02:00) Control de ritmo',
      '10:07:20 (02:17) Descarga',
    ]);
    expect(registro.cantidad('descarga')).toBe(1);
  });

  it('no anota nada si no empezó', () => {
    expect(new RegistroRcp().anotar('ritmo', las(10, 0, 0))).toBeNull();
  });

  it('deshacer borra el último evento pero nunca el inicio', () => {
    const registro = new RegistroRcp();
    registro.iniciar(las(10, 0, 0));
    registro.anotar('acceso', las(10, 1, 0));
    registro.deshacer();
    registro.deshacer();
    expect(registro.eventos.map((e) => e.tipo)).toEqual(['inicio']);
  });

  it('los eventos solo tienen tipo y horario: ningún dato del paciente', () => {
    const registro = new RegistroRcp();
    registro.iniciar(las(10, 0, 0));
    registro.anotar('medicacion', las(10, 3, 0));
    for (const evento of registro.eventos) expect(Object.keys(evento).sort()).toEqual(['hora', 'tipo', 'transcurrido']);
  });

  it('formatea la hora con ceros', () => {
    expect(formatearHora(las(9, 4, 7))).toBe('09:04:07');
  });
});
