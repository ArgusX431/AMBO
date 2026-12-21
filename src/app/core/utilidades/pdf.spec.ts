import { describe, it, expect } from 'vitest';
import { aWinAnsi, cortarLineas, generarPdf, textoDePdf } from './pdf';

const comoTexto = (b: Uint8Array) => Array.from(b, (x) => String.fromCharCode(x)).join('');

describe('Generador de PDF (AMBO-280)', () => {
  it('arma un PDF válido con referencias correctas', () => {
    const bytes = generarPdf([{ texto: 'Título', estilo: 'titulo' }, { texto: 'Hola' }]);
    const s = comoTexto(bytes);
    expect(s.startsWith('%PDF-1.4')).toBe(true);
    expect(s.trimEnd().endsWith('%%EOF')).toBe(true);
    const inicio = Number(/startxref\n(\d+)/.exec(s)![1]);
    expect(s.slice(inicio, inicio + 4)).toBe('xref');
    // Cada entrada de la tabla apunta al comienzo de su objeto.
    const entradas = s.slice(inicio).split('\n').slice(3).filter((l) => / n $/.test(l));
    entradas.forEach((l, i) => expect(s.slice(Number(l.slice(0, 10))).startsWith(`${i + 1} 0 obj\n`)).toBe(true));
  });

  it('escribe tildes y ñ en WinAnsi y escapa paréntesis', () => {
    expect(aWinAnsi('ñá·')).toEqual([0xf1, 0xe1, 0xb7]);
    expect(aWinAnsi('—→')).toEqual([0x97, 0x2d, 0x3e]);
    const texto = textoDePdf(generarPdf([{ texto: 'Valoración (año) y niño' }]));
    expect(Array.from(texto, (c) => c.charCodeAt(0))).toEqual(aWinAnsi('Valoración (año) y niño'));
  });

  it('corta líneas largas y pasa de página', () => {
    expect(cortarLineas('a '.repeat(200), 11).length).toBeGreaterThan(3);
    const muchas = Array.from({ length: 120 }, (_, i) => ({ texto: `Línea ${i}` }));
    const s = comoTexto(generarPdf(muchas));
    expect(/\/Count (\d+)/.exec(s)![1]).toBe('3');
  });
});
