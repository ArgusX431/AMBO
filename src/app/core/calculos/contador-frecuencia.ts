import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, redondear } from '../utilidades/numeros';

/** Qué se cuenta con el contador de frecuencias (AMBO-143). */
export type TipoFrecuencia = 'respiratoria' | 'cardiaca';

export const FRECUENCIAS: Record<TipoFrecuencia, { titulo: string; unidad: string; toque: string }> = {
  respiratoria: { titulo: 'Frecuencia respiratoria', unidad: 'respiraciones/min', toque: 'Tocá con cada respiración' },
  cardiaca: { titulo: 'Frecuencia cardíaca', unidad: 'latidos/min', toque: 'Tocá con cada latido' },
};

/**
 * Por minuto = toques × 60 ÷ segundos medidos. Ej.: 5 respiraciones en 15 s = 20 por minuto.
 * La medición del tiempo es la misma que la del contador de goteo (MedicionGoteo).
 */
export function calcularFrecuencia(toques: number, segundos: number, tipo: TipoFrecuencia): Calculo {
  if (!Number.isFinite(segundos) || segundos <= 0) return { ok: false, errores: { tiempo: 'Todavía no pasó tiempo de medición.' } };
  if (!Number.isInteger(toques) || toques <= 0) return { ok: false, errores: { toques: FRECUENCIAS[tipo].toque + '.' } };
  const { unidad } = FRECUENCIAS[tipo];
  const valor = (toques * 60) / segundos;
  const entero = redondear(valor);
  return {
    ok: true,
    resultado: {
      valor,
      unidad,
      texto: formatearNumero(entero, 0),
      formula: 'por minuto = toques × 60 ÷ segundos medidos',
      pasos: [`${toques} × 60 = ${toques * 60}`, `${toques * 60} ÷ ${formatearNumero(segundos, 1)} s = ${formatearNumero(entero, 0)} ${unidad}`],
      avisos: segundos < 60 ? ['Si el ritmo es irregular, medí durante 60 segundos.'] : undefined,
    },
  };
}
