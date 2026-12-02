/** Resultado de una calculadora, listo para mostrar con <app-formula-pasos>. */
export interface ResultadoCalculo {
  valor: number;
  unidad: string;
  /** Valor ya formateado para mostrar (con coma decimal). */
  texto: string;
  /** Valor redondeado, cuando corresponde (ej.: gotas enteras). */
  redondeado?: { valor: number; texto: string };
  /** La fórmula general, en palabras. */
  formula: string;
  /** El paso a paso con los números ingresados. */
  pasos: string[];
  /** Advertencias sobre el resultado (no reemplazan el doble chequeo). */
  avisos?: string[];
}

/** O hay resultado, o hay errores por campo. */
export type Calculo =
  | { ok: true; resultado: ResultadoCalculo }
  | { ok: false; errores: Record<string, string> };
