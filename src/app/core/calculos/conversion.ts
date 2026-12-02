import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, leerPositivo } from '../utilidades/numeros';

export type GrupoUnidad = 'masa' | 'volumen' | 'tiempo';

export interface Unidad {
  id: string;
  nombre: string;
  grupo: GrupoUnidad;
  /** Cuántas unidades base contiene (base: mcg, ml y min). */
  enBase: number;
}

export const UNIDADES: readonly Unidad[] = [
  { id: 'g', nombre: 'gramos (g)', grupo: 'masa', enBase: 1_000_000 },
  { id: 'mg', nombre: 'miligramos (mg)', grupo: 'masa', enBase: 1_000 },
  { id: 'mcg', nombre: 'microgramos (mcg)', grupo: 'masa', enBase: 1 },
  { id: 'l', nombre: 'litros (l)', grupo: 'volumen', enBase: 1_000 },
  { id: 'ml', nombre: 'mililitros (ml)', grupo: 'volumen', enBase: 1 },
  { id: 'h', nombre: 'horas (h)', grupo: 'tiempo', enBase: 60 },
  { id: 'min', nombre: 'minutos (min)', grupo: 'tiempo', enBase: 1 },
];

export const GRUPOS: Record<GrupoUnidad, string> = { masa: 'Masa', volumen: 'Volumen', tiempo: 'Tiempo' };

export function buscarUnidad(id: string): Unidad | undefined {
  return UNIDADES.find((u) => u.id === id);
}

/** Texto de la equivalencia entre dos unidades del mismo grupo, siempre con el 1 del lado de la mayor. */
export function equivalencia(desde: Unidad, hacia: Unidad): string {
  if (desde.id === hacia.id) return `Misma unidad (${desde.id})`;
  const [mayor, menor] = desde.enBase >= hacia.enBase ? [desde, hacia] : [hacia, desde];
  return `1 ${mayor.id} = ${formatearNumero(mayor.enBase / menor.enBase, 6)} ${menor.id}`;
}

/** Convierte un valor entre dos unidades del mismo grupo. Ej.: 1 g = 1000 mg. */
export function convertir(valor: string, desdeId: string, haciaId: string): Calculo {
  const desde = buscarUnidad(desdeId);
  const hacia = buscarUnidad(haciaId);
  if (!desde || !hacia) return { ok: false, errores: { unidad: 'Elegí las dos unidades.' } };
  if (desde.grupo !== hacia.grupo) {
    return { ok: false, errores: { unidad: `No se puede pasar de ${desde.id} a ${hacia.id}: miden cosas distintas.` } };
  }
  const lectura = leerPositivo(valor, 'el valor');
  if ('error' in lectura) return { ok: false, errores: { valor: lectura.error } };

  const resultado = (lectura.valor * desde.enBase) / hacia.enBase;
  const texto = formatearNumero(resultado, 6);
  const usada = equivalencia(desde, hacia);
  const operacion = desde.enBase >= hacia.enBase ? '×' : '÷';
  const factor = formatearNumero(Math.max(desde.enBase, hacia.enBase) / Math.min(desde.enBase, hacia.enBase), 6);
  return {
    ok: true,
    resultado: {
      valor: resultado,
      unidad: hacia.id,
      texto,
      formula: usada,
      pasos:
        desde.id === hacia.id
          ? [`${formatearNumero(lectura.valor, 6)} ${desde.id} = ${texto} ${hacia.id}`]
          : [
              `Equivalencia: ${usada}`,
              `${formatearNumero(lectura.valor, 6)} ${desde.id} ${operacion} ${factor} = ${texto} ${hacia.id}`,
            ],
    },
  };
}
