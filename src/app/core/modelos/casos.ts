import { SERVICIOS_PRACTICA } from './practicas';

/** Casos ficticios (AMBO-304). Filtro por servicio: los mismos de la guía de prácticas, más la ficha de uso. */
export const SERVICIOS_CASOS: readonly string[] = ['Cómo usarlos', ...SERVICIOS_PRACTICA.filter((s) => s !== 'Antes de empezar')];

/** Secciones que tiene todo caso, en orden. */
export const SECCIONES_CASO: readonly string[] = ['Situación', 'Qué valorar', 'Problemas de enfermería', 'Intervenciones', 'Para pensar'];

/** Aviso que llevan todos los casos. */
export const AVISO_CASO = 'Caso inventado para estudiar: no corresponde a ninguna persona real.';
