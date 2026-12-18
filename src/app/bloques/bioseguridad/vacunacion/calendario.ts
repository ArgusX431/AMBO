/** Un hito del calendario, verificado contra la fuente indicada (AMBO-235). Sin cantidades. */
export interface HitoVacuna {
  vacuna: string;
  cuando: string;
}

export interface GrupoCalendario {
  id: string;
  nombre: string;
  hitos: HitoVacuna[];
}

/**
 * Calendario de vacunación (AMBO-234/235). Solo se cargan los hitos que se pudieron verificar
 * en la fuente oficial; el resto se consulta en el calendario oficial completo.
 */
export const CALENDARIO_VACUNACION = {
  nombre: 'Calendario Nacional de Vacunación 2026',
  version: 'Publicado por el Ministerio de Salud de la Nación el 23/12/2025; modificado por la Resolución 339/2026 (Boletín Oficial del 26/02/2026).',
  revisado: '2026-12-18',
  fuente:
    'Ministerio de Salud de la Nación, Calendario Nacional de Vacunación 2026 y Resolución 339/2026; Ministerio de Salud de la Provincia de Buenos Aires, Calendario de Vacunación 2026.',
  enlaces: [
    { texto: 'Calendario Nacional de Vacunación 2026 (PDF oficial)', url: 'https://www.argentina.gob.ar/sites/default/files/2025-12-23_calendario_nacional_vacunacion.pdf' },
    { texto: 'Resolución 339/2026 (triple viral)', url: 'https://www.argentina.gob.ar/normativa/nacional/norma-423397/texto' },
    { texto: 'Recomendaciones, manuales y lineamientos del Ministerio', url: 'https://www.argentina.gob.ar/salud/inmunoprevenibles/recomendaciones-manuales-y-lineamientos' },
  ],
  grupos: [
    {
      id: 'recien-nacido',
      nombre: 'Recién nacido',
      hitos: [
        { vacuna: 'BCG', cuando: 'Al nacer, antes del alta.' },
        { vacuna: 'Hepatitis B', cuando: 'En las primeras 12 horas de vida.' },
      ],
    },
    { id: 'lactantes', nombre: 'Lactantes (2 a 6 meses)', hitos: [] },
    {
      id: 'primera-infancia',
      nombre: '12 a 18 meses',
      hitos: [
        { vacuna: 'Triple viral (sarampión, rubéola y paperas)', cuando: 'Primera dosis a los 12 meses.' },
        { vacuna: 'Triple viral', cuando: 'Segunda dosis entre los 15 y los 18 meses (nacidos desde el 1/7/2024).' },
      ],
    },
    {
      id: 'ingreso-escolar',
      nombre: '5 años',
      hitos: [{ vacuna: 'Triple viral', cuando: 'Segunda dosis a los 5 años para los nacidos entre 2021 y el 30/6/2024.' }],
    },
    { id: 'once-anios', nombre: '11 años', hitos: [] },
    {
      id: 'adultos',
      nombre: 'Adultos',
      hitos: [
        { vacuna: 'Doble bacteriana (difteria y tétanos)', cuando: 'Refuerzo cada 10 años.' },
        { vacuna: 'Antigripal', cuando: 'Todos los años a partir de los 65 y en grupos de riesgo.' },
      ],
    },
    {
      id: 'gestantes',
      nombre: 'Embarazo y puerperio',
      hitos: [
        { vacuna: 'Antigripal', cuando: 'En cada embarazo, en cualquier trimestre; si no se dio, en el puerperio antes del alta.' },
        { vacuna: 'Triple bacteriana acelular (dTpa)', cuando: 'En cada embarazo, desde la semana 20.' },
        { vacuna: 'Virus sincicial respiratorio (VSR)', cuando: 'Entre las semanas 32 y 36 de gestación.' },
      ],
    },
    {
      id: 'personal-salud',
      nombre: 'Personal de salud',
      hitos: [
        { vacuna: 'Antigripal', cuando: 'Todos los años.' },
        { vacuna: 'Hepatitis B', cuando: 'Esquema completo y control de anticuerpos.' },
      ],
    },
  ] as GrupoCalendario[],
} as const;
