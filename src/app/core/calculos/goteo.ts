import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, leerPositivo } from '../utilidades/numeros';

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
