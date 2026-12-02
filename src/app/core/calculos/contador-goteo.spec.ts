import { describe, it, expect } from 'vitest';
import { MedicionGoteo, calcularGoteoMedido, compararGoteo } from './contador-goteo';

describe('calcularGoteoMedido', () => {
  it('10 toques en 30 s son 20 gotas/min', () => {
    const calculo = calcularGoteoMedido(10, 30);
    expect(calculo.ok && calculo.resultado.texto).toBe('20');
    expect(calculo.ok && calculo.resultado.formula).toContain('× 60');
  });

  it('en 15 s multiplica por 4 y en 60 s queda igual', () => {
    expect(calcularGoteoMedido(5, 15).ok && calcularGoteoMedido(5, 15)).toMatchObject({ resultado: { valor: 20 } });
    expect(calcularGoteoMedido(21, 60).ok && calcularGoteoMedido(21, 60)).toMatchObject({ resultado: { valor: 21 } });
  });

  it('sin gotas o sin tiempo no hay resultado', () => {
    expect(calcularGoteoMedido(0, 30).ok).toBe(false);
    expect(calcularGoteoMedido(10, 0).ok).toBe(false);
  });
});

describe('MedicionGoteo', () => {
  it('cuenta los toques solo mientras dura la medición', () => {
    const medicion = new MedicionGoteo(30);
    expect(medicion.tocar(0)).toBe(false); // todavía no empezó
    medicion.iniciar(1_000);
    for (let i = 1; i <= 10; i++) expect(medicion.tocar(1_000 + i * 2_900)).toBe(true);
    expect(medicion.tocar(31_000)).toBe(false); // ya pasaron 30 s
    const estado = medicion.estado(40_000);
    expect(estado).toMatchObject({ toques: 10, terminada: true, midiendo: false, transcurrido: 30, restante: 0 });
  });

  it('informa el tiempo transcurrido y el restante', () => {
    const medicion = new MedicionGoteo(15);
    medicion.iniciar(0);
    expect(medicion.estado(5_000)).toMatchObject({ midiendo: true, transcurrido: 5, restante: 10 });
  });

  it('volver a iniciar borra los toques anteriores', () => {
    const medicion = new MedicionGoteo(30);
    medicion.iniciar(0);
    medicion.tocar(1_000);
    medicion.iniciar(50_000);
    expect(medicion.estado(51_000).toques).toBe(0);
  });
});

describe('compararGoteo', () => {
  it('muestra la diferencia con el objetivo', () => {
    expect(compararGoteo(24, 21)).toMatchObject({ diferencia: 3, porcentaje: 14, estado: 'rapido' });
    expect(compararGoteo(24, 21)?.texto).toBe('Va más rápido que lo indicado: +3 gotas/min (+14 %).');
    expect(compararGoteo(18, 21)).toMatchObject({ diferencia: -3, estado: 'lento' });
    expect(compararGoteo(18, 21)?.texto).toBe('Va más lento que lo indicado: -3 gotas/min (-14 %).');
  });

  it('coincide si la diferencia redondeada es cero', () => {
    expect(compararGoteo(20.8, 21)?.estado).toBe('coincide');
  });

  it('sin objetivo o sin medición no compara', () => {
    expect(compararGoteo(20, 0)).toBeNull();
    expect(compararGoteo(0, 21)).toBeNull();
  });
});
