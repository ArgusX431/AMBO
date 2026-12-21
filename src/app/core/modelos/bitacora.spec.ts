import { describe, it, expect } from 'vitest';
import { ROTACIONES_ESTUDIO } from './estudio';
import {
  bloquesPdfBitacora,
  conteoProcedimientos,
  fechaLegible,
  hoy,
  problemasDeHoras,
  problemasDeProcedimiento,
  totalesPorRotacion,
} from './bitacora';
import { generarPdf, textoDePdf } from '../utilidades/pdf';

const [r1, r2] = ROTACIONES_ESTUDIO;
const horas = (fecha: string, rotacion: string, h: number, nota = '') => ({ fecha, rotacion, horas: h, nota });
const proc = (procedimiento: string, modo: 'realizado' | 'presenciado', otro = '', nota = '') => ({
  fecha: '2026-12-01',
  rotacion: r1,
  procedimiento,
  otro,
  modo,
  nota,
});

describe('Bitácora de prácticas (AMBO-301 a 303)', () => {
  it('valida las horas', () => {
    expect(problemasDeHoras(horas('2026-12-01', r1, 6))).toEqual([]);
    expect(problemasDeHoras(horas('2026-12-01', r1, 7.5))).toEqual([]);
    expect(problemasDeHoras(horas('2026-12-01', r1, 7.3)).join(' ')).toContain('media hora');
    expect(problemasDeHoras(horas('2026-12-01', r1, 25)).join(' ')).toContain('24');
    expect(problemasDeHoras(horas('', 'Nada', 6)).length).toBe(2);
    expect(problemasDeHoras(horas('2026-12-01', r1, 6, 'DNI 30123456')).join(' ')).toContain('datos de pacientes');
  });

  it('suma el total por rotación (AMBO-301)', () => {
    const t = totalesPorRotacion([horas('2026-12-01', r1, 6), horas('2026-12-02', r1, 6.5), horas('2026-12-02', r2, 4), horas('2026-12-02', r1, 1)]);
    expect(t).toEqual([
      { rotacion: r1, horas: 13.5, dias: 2 },
      { rotacion: r2, horas: 4, dias: 1 },
    ]);
  });

  it('elige el procedimiento de una lista y cuenta hechos y vistos (AMBO-302)', () => {
    expect(problemasDeProcedimiento(proc('Nebulización', 'realizado'))).toEqual([]);
    expect(problemasDeProcedimiento(proc('Inventado', 'realizado')).join(' ')).toContain('de la lista');
    expect(problemasDeProcedimiento(proc('Otro', 'realizado')).join(' ')).toContain('qué procedimiento');
    const c = conteoProcedimientos([proc('Nebulización', 'realizado'), proc('Nebulización', 'presenciado'), proc('Nebulización', 'realizado'), proc('Otro', 'presenciado', 'Punción lumbar')]);
    expect(c).toEqual([
      { procedimiento: 'Nebulización', realizados: 2, presenciados: 1 },
      { procedimiento: 'Punción lumbar', realizados: 0, presenciados: 1 },
    ]);
  });

  it('el PDF tiene totales y procedimientos, sin notas (AMBO-303)', () => {
    const t = textoDePdf(
      generarPdf(bloquesPdfBitacora([horas('2026-12-01', r1, 6, 'nota privada')], [proc('Nebulización', 'realizado', '', 'cama 4 JP')], 'Agustina')),
    );
    expect(t).toContain('Estudiante: Agustina');
    expect(t).toContain(`${r1}: 6 h en 1 día`);
    expect(t).toContain('Nebulización: 1 realizados, 0 presenciados');
    expect(t).not.toContain('nota privada');
    expect(t).not.toContain('JP');
  });

  it('fechas', () => {
    expect(fechaLegible('2026-12-21')).toBe('21/12/2026');
    expect(hoy(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
