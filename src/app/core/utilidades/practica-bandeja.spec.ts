import { describe, it, expect } from 'vitest';
import { iniciarPractica, mezclar, pedidoActual, responder, terminada } from './practica-bandeja';

/** Azar fijo para que la mezcla sea predecible. */
const siempreCero = () => 0;

describe('Práctica de bandejas (AMBO-83)', () => {
  it('mezclar no pierde ni repite elementos y no toca la lista original', () => {
    const lista = ['a', 'b', 'c', 'd'];
    const mezclada = mezclar(lista, siempreCero);
    expect([...mezclada].sort()).toEqual(lista);
    expect(lista).toEqual(['a', 'b', 'c', 'd']);
    expect(mezclada).toEqual(['b', 'c', 'd', 'a']);
  });

  it('cuenta aciertos y errores y termina al pasar por todos', () => {
    let estado = iniciarPractica(['a', 'b', 'c'], () => 0.999);
    expect(estado.orden).toEqual(['a', 'b', 'c']);
    estado = responder(estado, 'a');
    expect(estado.ultima).toEqual({ pedido: 'a', tocado: 'a', acierto: true });
    estado = responder(estado, 'a');
    expect(estado.ultima).toEqual({ pedido: 'b', tocado: 'a', acierto: false });
    expect(terminada(estado)).toBe(false);
    estado = responder(estado, 'c');
    expect(terminada(estado)).toBe(true);
    expect(estado.aciertos).toBe(2);
    expect(pedidoActual(estado)).toBeNull();
  });

  it('después de terminar, tocar no cambia el puntaje', () => {
    let estado = responder(iniciarPractica(['a']), 'a');
    const final = responder(estado, 'b');
    expect(final).toBe(estado);
    estado = final;
    expect(estado.aciertos).toBe(1);
  });
});
