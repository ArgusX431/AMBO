import { Calculo } from '../modelos/calculo.model';
import { formatearNumero } from '../utilidades/numeros';
import { buscarUnidad, equivalencia } from './conversion';
import { leerCampos } from './goteo';

/** Unidades que se pueden usar para la indicación y la presentación. */
export const UNIDADES_DOSIS = ['g', 'mg', 'mcg', 'UI'] as const;
export type UnidadDosis = (typeof UNIDADES_DOSIS)[number];

/** Cuántas unidades base hay en cada una. Las UI no se convierten a masa. */
function enBase(unidad: UnidadDosis): number {
  return unidad === 'UI' ? 1 : buscarUnidad(unidad)!.enBase;
}

/**
 * ml a cargar = dosis indicada ÷ cantidad de la presentación × volumen de la presentación.
 * Ej.: indicación 500 mg; presentación 1 g en 10 ml → 5 ml.
 * La dosis la escribe el usuario a partir de la orden médica: la app no sugiere dosis.
 */
export function calcularMlAdministrar(
  dosis: string,
  unidadDosis: UnidadDosis,
  cantidad: string,
  unidadCantidad: UnidadDosis,
  volumen: string,
): Calculo {
  if ((unidadDosis === 'UI') !== (unidadCantidad === 'UI')) {
    return { ok: false, errores: { unidad: 'Las UI no se pueden convertir a g, mg ni mcg: usá la misma unidad en la indicación y en la presentación.' } };
  }
  const lectura = leerCampos({
    dosis: { texto: dosis, etiqueta: 'la dosis indicada' },
    cantidad: { texto: cantidad, etiqueta: 'la cantidad de la presentación' },
    volumen: { texto: volumen, etiqueta: 'el volumen de la presentación' },
  });
  if (!lectura.ok) return lectura;
  const { dosis: d, cantidad: c, volumen: v } = lectura.valores;

  // Se pasa la presentación a la unidad de la indicación.
  const cantidadEnUnidadDosis = (c * enBase(unidadCantidad)) / enBase(unidadDosis);
  const valor = (d / cantidadEnUnidadDosis) * v;
  const texto = formatearNumero(valor, 2);

  const pasos: string[] = [];
  if (unidadDosis !== unidadCantidad) {
    pasos.push(
      `Misma unidad: ${equivalencia(buscarUnidad(unidadCantidad)!, buscarUnidad(unidadDosis)!)}, ` +
        `así que ${formatearNumero(c, 6)} ${unidadCantidad} = ${formatearNumero(cantidadEnUnidadDosis, 6)} ${unidadDosis}`,
    );
  }
  pasos.push(
    `${formatearNumero(d, 6)} ${unidadDosis} ÷ ${formatearNumero(cantidadEnUnidadDosis, 6)} ${unidadDosis} × ` +
      `${formatearNumero(v, 6)} ml = ${texto} ml`,
  );

  const avisos: string[] = [];
  if (valor > v) {
    avisos.push(`El resultado (${texto} ml) es más que una unidad de la presentación (${formatearNumero(v, 6)} ml). Revisá la indicación y la presentación.`);
  }
  if (valor < 0.1) {
    avisos.push('Es un volumen muy chico para cargar con precisión. Revisá las unidades.');
  }

  return {
    ok: true,
    resultado: {
      valor,
      unidad: 'ml',
      texto,
      formula: 'ml = dosis indicada ÷ cantidad de la presentación × volumen de la presentación',
      pasos,
      avisos: avisos.length ? avisos : undefined,
    },
  };
}
