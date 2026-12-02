import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, leerPositivo, redondear } from '../utilidades/numeros';

/** Lee varios campos positivos de una vez. Devuelve los valores o los errores por campo. */
export function leerCampos<K extends string>(
  campos: Record<K, { texto: string; etiqueta: string }>,
): { ok: true; valores: Record<K, number> } | { ok: false; errores: Record<string, string> } {
  const valores = {} as Record<K, number>;
  const errores: Record<string, string> = {};
  for (const clave of Object.keys(campos) as K[]) {
    const lectura = leerPositivo(campos[clave].texto, campos[clave].etiqueta);
    if ('error' in lectura) errores[clave] = lectura.error;
    else valores[clave] = lectura.valor;
  }
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, valores };
}

/** ml/h = volumen (ml) ÷ tiempo (h). Ej.: 1000 ml en 8 h = 125 ml/h. */
export function calcularMlHora(volumen: string, horas: string): Calculo {
  const lectura = leerCampos({
    volumen: { texto: volumen, etiqueta: 'el volumen' },
    horas: { texto: horas, etiqueta: 'el tiempo' },
  });
  if (!lectura.ok) return lectura;
  const { volumen: v, horas: h } = lectura.valores;
  const valor = v / h;
  const texto = formatearNumero(valor, 1);
  return {
    ok: true,
    resultado: {
      valor,
      unidad: 'ml/h',
      texto,
      formula: 'ml/h = volumen (ml) ÷ tiempo (h)',
      pasos: [`${formatearNumero(v)} ml ÷ ${formatearNumero(h)} h = ${texto} ml/h`],
    },
  };
}

/**
 * Goteo por minuto = volumen (ml) × factor de goteo ÷ (horas × 60).
 * El factor depende del equipo: macrogotero 20 gotas/ml (a veces 10 o 15), microgotero 60.
 */
function calcularGoteo(volumen: string, horas: string, factor: string, unidad: string, unidadFactor: string): Calculo {
  const lectura = leerCampos({
    volumen: { texto: volumen, etiqueta: 'el volumen' },
    horas: { texto: horas, etiqueta: 'el tiempo' },
    factor: { texto: factor, etiqueta: 'el factor de goteo' },
  });
  if (!lectura.ok) return lectura;
  const { volumen: v, horas: h, factor: f } = lectura.valores;
  const minutos = h * 60;
  const valor = (v * f) / minutos;
  const texto = formatearNumero(valor, 1);
  const entero = redondear(valor);
  return {
    ok: true,
    resultado: {
      valor,
      unidad,
      texto,
      redondeado: { valor: entero, texto: formatearNumero(entero, 0) },
      formula: `${unidad} = volumen (ml) × factor (${unidadFactor}) ÷ (horas × 60)`,
      pasos: [
        `${formatearNumero(h)} h × 60 = ${formatearNumero(minutos)} minutos`,
        `${formatearNumero(v)} ml × ${formatearNumero(f)} = ${formatearNumero(v * f)} ${unidadFactor.split('/')[0]}`,
        `${formatearNumero(v * f)} ÷ ${formatearNumero(minutos)} min = ${texto} ${unidad}`,
        `Redondeado: ${formatearNumero(entero, 0)} ${unidad}`,
      ],
      avisos:
        entero === 0
          ? ['Da menos de una gota por minuto: revisá los datos. Para volúmenes tan chicos conviene una bomba de infusión.']
          : undefined,
    },
  };
}

/** Macrogotero. Ej.: 500 ml en 8 h con 20 gotas/ml = 20,8 → 21 gotas/min. */
export function calcularGotasMin(volumen: string, horas: string, factor: string): Calculo {
  return calcularGoteo(volumen, horas, factor, 'gotas/min', 'gotas/ml');
}

/** Microgotero (60 microgotas/ml). Ej.: 500 ml en 8 h = 62,5 → 63 microgotas/min. */
export function calcularMicrogotasMin(volumen: string, horas: string): Calculo {
  return calcularGoteo(volumen, horas, '60', 'microgotas/min', 'microgotas/ml');
}
