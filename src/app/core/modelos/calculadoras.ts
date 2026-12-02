/** Una herramienta del bloque "Herramientas de cálculo". */
export interface Calculadora {
  id: string;
  titulo: string;
  descripcion: string;
  icono: string;
  /** Tarjeta de Jira que la implementa. */
  tarjeta: string;
  /** Ruta de la pantalla. Mientras sea null, se muestra como "Próximamente". */
  ruta: string | null;
}

/** Todas las calculadoras del bloque 1, en el orden del documento. */
export const CALCULADORAS: readonly Calculadora[] = [
  { id: 'ml-h', titulo: 'ml/h', descripcion: 'Velocidad para programar la bomba de infusión.', icono: 'speedometer-outline', tarjeta: 'AMBO-46', ruta: '/calculos/ml-h' },
  { id: 'gotas-min', titulo: 'Gotas por minuto (macrogotero)', descripcion: 'Goteo con macrogotero y factor de goteo ajustable.', icono: 'water-outline', tarjeta: 'AMBO-47', ruta: '/calculos/gotas-min' },
  { id: 'microgotas-min', titulo: 'Microgotas por minuto', descripcion: 'Goteo con microgotero.', icono: 'eyedrop-outline', tarjeta: 'AMBO-48', ruta: '/calculos/microgotas-min' },
  { id: 'conversion', titulo: 'Conversión de unidades', descripcion: 'g, mg, mcg, l, ml, horas y minutos.', icono: 'swap-horizontal-outline', tarjeta: 'AMBO-49', ruta: '/calculos/conversion' },
  { id: 'ml-administrar', titulo: 'ml a administrar', descripcion: 'Cuántos ml cargar según la orden médica y la presentación.', icono: 'medical-outline', tarjeta: 'AMBO-50', ruta: '/calculos/ml-administrar' },
  { id: 'contador-goteo', titulo: 'Contador de goteo', descripcion: 'Tocá la pantalla con cada gota y compará con el goteo indicado.', icono: 'hand-left-outline', tarjeta: 'AMBO-51', ruta: '/calculos/contador-goteo' },
  { id: 'balance-hidrico', titulo: 'Balance hídrico', descripcion: 'Ingresos y egresos del turno, con el resultado.', icono: 'bar-chart-outline', tarjeta: 'AMBO-53', ruta: '/calculos/balance-hidrico' },
];
