import { describe, it, expect } from 'vitest';
import { MedicionGoteo, calcularGoteoMedido, compararGoteo } from './contador-goteo';
import { Movimiento, calcularBalance } from './balance';

/** Lógica de tiempo del contador de goteo y de suma del balance hídrico (AMBO-57). */

describe('Contador de goteo: criterios de Jira', () => {
  it('AMBO-51: 10 toques en 30 s → 20 gotas/min', () => {
    const medicion = new MedicionGoteo(30);
    medicion.iniciar(0);
    for (let i = 1; i <= 10; i++) medicion.tocar(i * 2_800);
    const estado = medicion.estado(30_000);
    const calculo = calcularGoteoMedido(estado.toques, estado.transcurrido);
    expect(calculo.ok && calculo.resultado.texto).toBe('20');
  });

  it('AMBO-52: con objetivo 21 y medido 20 muestra la diferencia', () => {
    expect(compararGoteo(20, 21)).toMatchObject({ diferencia: -1, estado: 'lento' });
  });
});

describe('Contador de goteo: tiempo', () => {
  it('un toque justo al cumplirse el tiempo ya no cuenta', () => {
    const medicion = new MedicionGoteo(15);
    medicion.iniciar(0);
    expect(medicion.tocar(14_999)).toBe(true);
    expect(medicion.tocar(15_000)).toBe(false);
    expect(medicion.estado(15_000).toques).toBe(1);
  });

  it('el transcurrido nunca supera la ventana ni es negativo', () => {
    const medicion = new MedicionGoteo(30);
    medicion.iniciar(10_000);
    expect(medicion.estado(5_000).transcurrido).toBe(0); // reloj que vuelve atrás
    expect(medicion.estado(500_000).transcurrido).toBe(30);
  });

  it('toques muy seguidos se cuentan todos', () => {
    const medicion = new MedicionGoteo(60);
    medicion.iniciar(0);
    for (let i = 0; i < 200; i++) medicion.tocar(i * 50);
    expect(medicion.estado(60_000).toques).toBe(200);
  });

  it('reiniciar vuelve al estado inicial', () => {
    const medicion = new MedicionGoteo(30);
    medicion.iniciar(0);
    medicion.tocar(100);
    medicion.reiniciar();
    expect(medicion.estado(1_000)).toMatchObject({ midiendo: false, terminada: false, toques: 0 });
  });

  it('el resultado no depende de la ventana elegida si el goteo es el mismo', () => {
    const goteo15 = calcularGoteoMedido(5, 15);
    const goteo60 = calcularGoteoMedido(20, 60);
    expect(goteo15.ok && goteo60.ok && goteo15.resultado.valor === goteo60.resultado.valor).toBe(true);
  });
});

describe('Balance hídrico: suma', () => {
  let id = 0;
  const mov = (clase: Movimiento['clase'], tipo: string, ml: number): Movimiento => ({ id: ++id, clase, tipo, ml, detalle: '' });

  it('AMBO-55: 2000 ml de ingresos y 1500 ml de egresos → +500 ml', () => {
    expect(calcularBalance([mov('ingreso', 'parenteral', 2000), mov('egreso', 'diuresis', 1500)]).texto).toBe('+500 ml');
  });

  it('suma muchos movimientos chicos sin perder precisión', () => {
    const muchos = Array.from({ length: 100 }, () => mov('ingreso', 'oral', 10.1));
    expect(calcularBalance(muchos)).toMatchObject({ balance: 1010, texto: '+1010 ml' });
  });

  it('los totales por tipo suman lo mismo que los totales generales', () => {
    const movimientos = [
      mov('ingreso', 'oral', 300), mov('ingreso', 'parenteral', 1000), mov('ingreso', 'otros', 50),
      mov('egreso', 'diuresis', 900), mov('egreso', 'drenajes', 120), mov('egreso', 'vomitos', 80), mov('egreso', 'otros', 20),
    ];
    const resumen = calcularBalance(movimientos);
    const sumar = (clase: string) => resumen.porTipo.filter((t) => t.clase === clase).reduce((s, t) => s + t.ml, 0);
    expect(sumar('ingreso')).toBe(resumen.totalIngresos);
    expect(sumar('egreso')).toBe(resumen.totalEgresos);
    expect(resumen.texto).toBe('+230 ml');
  });
});
