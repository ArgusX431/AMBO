import { describe, it, expect } from 'vitest';
import { Herida, cambioSuperficie, controlVacio, evolucion, leerMedida, problemasDeControl, problemasDeHerida, superficie, textoMedidas } from './herida';

const control = (id: string, fecha: string, largo: number | null, ancho: number | null) => ({ ...controlVacio(), id, fecha, largo, ancho });

describe('Seguimiento de heridas (AMBO-263)', () => {
  it('lee medidas con coma o punto', () => {
    expect(leerMedida('3,5')).toBe(3.5);
    expect(leerMedida('2')).toBe(2);
    expect(leerMedida(' ')).toBeNull();
    expect(leerMedida('dos')).toBeNaN();
  });

  it('valida la herida y el control', () => {
    expect(problemasDeHerida('Sacro', 'Por presión')).toEqual([]);
    expect(problemasDeHerida('', 'Nada').length).toBe(2);
    expect(problemasDeControl(controlVacio())).toEqual(['Cargá al menos una medida o una observación.']);
    expect(problemasDeControl({ ...controlVacio(), largo: Number.NaN }).join(' ')).toContain('largo');
    expect(problemasDeControl({ ...controlVacio(), largo: 150 }).join(' ')).toContain('100');
    expect(problemasDeControl({ ...controlVacio(), nota: 'DNI 30.123.456' }).join(' ')).toContain('documento');
    expect(problemasDeControl({ ...controlVacio(), tejidos: ['Granulación'] })).toEqual([]);
  });

  it('muestra la evolución por fecha y el cambio de largo × ancho', () => {
    const h: Herida = {
      id: 'h',
      ubicacion: 'Sacro',
      tipo: 'Por presión',
      creada: '2026-12-01T08:00',
      controles: [control('b', '2026-12-08T08:00', 3, 2), control('a', '2026-12-01T08:00', 4, 2.5), control('c', '2026-12-15T08:00', 3, 2)],
    };
    const lista = evolucion(h);
    expect(lista.map((c) => c.id)).toEqual(['a', 'b', 'c']);
    expect(superficie(lista[0])).toBe(10);
    expect(cambioSuperficie(lista[1], lista[0])).toBe('−4 cm²');
    expect(cambioSuperficie(lista[2], lista[1])).toBe('sin cambio');
    expect(cambioSuperficie(lista[0], undefined)).toBe('');
    expect(cambioSuperficie(control('d', 'x', 3, null), lista[0])).toBe('');
  });

  it('escribe las medidas', () => {
    expect(textoMedidas({ largo: 3, ancho: 2, profundidad: 0.5 })).toBe('3 × 2 × 0,5 cm');
    expect(textoMedidas({ largo: null, ancho: null, profundidad: null })).toBe('');
  });
});
