import { AvisoFicha } from './ficha.model';

/**
 * Aviso que se agrega arriba de toda ficha marcada como de alto riesgo.
 * Criterio para marcar: lista de medicamentos de alto riesgo de ISMP (2024), adaptada.
 */
export const AVISO_ALTO_RIESGO: AvisoFicha = {
  nivel: 'critico',
  texto:
    'Medicamento de alto riesgo: un error puede causar daño grave. Hacé el doble chequeo independiente que indique el protocolo de tu servicio.',
};
