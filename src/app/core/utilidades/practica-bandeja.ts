/** Modo práctica de las bandejas (AMBO-83): la app nombra un elemento y hay que tocarlo en el dibujo. */

export interface RespuestaPractica {
  /** Lo que se pidió. */
  pedido: string;
  /** Lo que se tocó. */
  tocado: string;
  acierto: boolean;
}

export interface EstadoPractica {
  /** Elementos a pedir, en el orden de esta vuelta. */
  orden: string[];
  /** Cuál se está pidiendo ahora. */
  indice: number;
  aciertos: number;
  /** La última respuesta, para mostrar si estuvo bien o cuál era. */
  ultima: RespuestaPractica | null;
}

/** Mezcla una copia de la lista (Fisher-Yates). `azar` devuelve un número en [0, 1), como Math.random. */
export function mezclar<T>(lista: readonly T[], azar: () => number = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function iniciarPractica(ids: readonly string[], azar: () => number = Math.random): EstadoPractica {
  return { orden: mezclar(ids, azar), indice: 0, aciertos: 0, ultima: null };
}

export function pedidoActual(estado: EstadoPractica): string | null {
  return estado.orden[estado.indice] ?? null;
}

export function terminada(estado: EstadoPractica): boolean {
  return estado.indice >= estado.orden.length;
}

/** Registra lo que se tocó y pasa al siguiente. Si ya terminó, no cambia nada. */
export function responder(estado: EstadoPractica, tocado: string): EstadoPractica {
  const pedido = pedidoActual(estado);
  if (pedido === null) return estado;
  const acierto = tocado === pedido;
  return {
    ...estado,
    indice: estado.indice + 1,
    aciertos: estado.aciertos + (acierto ? 1 : 0),
    ultima: { pedido, tocado, acierto },
  };
}
