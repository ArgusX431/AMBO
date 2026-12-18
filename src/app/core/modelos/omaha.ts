/**
 * Sistema Omaha: esquema de clasificación de problemas (dominio público).
 * Traducción propia al español de los 4 dominios, los 42 problemas y los
 * modificadores. Se guarda el nombre original en inglés para poder buscarlo
 * en la fuente: https://www.omahasystem.org/problemclassificationscheme
 */

export const DOMINIOS_OMAHA = [
  { id: 'ambiental', nombre: 'Ambiental', original: 'Environmental', descripcion: 'Recursos materiales y entorno físico de la persona, el hogar y la comunidad.' },
  { id: 'psicosocial', nombre: 'Psicosocial', original: 'Psychosocial', descripcion: 'Conducta, comunicación, vínculos y desarrollo.' },
  { id: 'fisiologico', nombre: 'Fisiológico', original: 'Physiological', descripcion: 'Funcionamiento de los procesos que mantienen la vida.' },
  { id: 'conductas', nombre: 'Conductas relacionadas con la salud', original: 'Health-related Behaviors', descripcion: 'Actividades que mantienen o promueven el bienestar, la recuperación o la rehabilitación.' },
] as const;

export type DominioOmaha = (typeof DOMINIOS_OMAHA)[number]['id'];

export interface ProblemaOmaha {
  id: string;
  nombre: string;
  original: string;
  dominio: DominioOmaha;
}

function p(dominio: DominioOmaha, nombre: string, original: string): ProblemaOmaha {
  const id = 'omaha-' + original.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  return { id, nombre, original, dominio };
}

export const PROBLEMAS_OMAHA: ProblemaOmaha[] = [
  p('ambiental', 'Ingresos', 'Income'),
  p('ambiental', 'Saneamiento', 'Sanitation'),
  p('ambiental', 'Vivienda', 'Residence'),
  p('ambiental', 'Seguridad en el barrio o el trabajo', 'Neighborhood/workplace safety'),

  p('psicosocial', 'Comunicación con recursos de la comunidad', 'Communication with community resources'),
  p('psicosocial', 'Contacto social', 'Social contact'),
  p('psicosocial', 'Cambio de rol', 'Role change'),
  p('psicosocial', 'Relaciones interpersonales', 'Interpersonal relationship'),
  p('psicosocial', 'Espiritualidad', 'Spirituality'),
  p('psicosocial', 'Duelo', 'Grief'),
  p('psicosocial', 'Salud mental', 'Mental health'),
  p('psicosocial', 'Sexualidad', 'Sexuality'),
  p('psicosocial', 'Cuidado de otros y crianza', 'Caretaking/parenting'),
  p('psicosocial', 'Negligencia', 'Neglect'),
  p('psicosocial', 'Maltrato', 'Abuse'),
  p('psicosocial', 'Crecimiento y desarrollo', 'Growth and development'),

  p('fisiologico', 'Audición', 'Hearing'),
  p('fisiologico', 'Visión', 'Vision'),
  p('fisiologico', 'Habla y lenguaje', 'Speech and language'),
  p('fisiologico', 'Salud bucal', 'Oral health'),
  p('fisiologico', 'Cognición', 'Cognition'),
  p('fisiologico', 'Dolor', 'Pain'),
  p('fisiologico', 'Conciencia', 'Consciousness'),
  p('fisiologico', 'Piel', 'Skin'),
  p('fisiologico', 'Función neuromusculoesquelética', 'Neuro-musculo-skeletal function'),
  p('fisiologico', 'Respiración', 'Respiration'),
  p('fisiologico', 'Circulación', 'Circulation'),
  p('fisiologico', 'Digestión e hidratación', 'Digestion-hydration'),
  p('fisiologico', 'Función intestinal', 'Bowel function'),
  p('fisiologico', 'Función urinaria', 'Urinary function'),
  p('fisiologico', 'Función reproductiva', 'Reproductive function'),
  p('fisiologico', 'Embarazo', 'Pregnancy'),
  p('fisiologico', 'Puerperio', 'Postpartum'),
  p('fisiologico', 'Enfermedad transmisible o infecciosa', 'Communicable/infectious condition'),

  p('conductas', 'Nutrición', 'Nutrition'),
  p('conductas', 'Sueño y descanso', 'Sleep and rest patterns'),
  p('conductas', 'Actividad física', 'Physical activity'),
  p('conductas', 'Cuidado personal', 'Personal care'),
  p('conductas', 'Consumo de sustancias', 'Substance use'),
  p('conductas', 'Planificación familiar', 'Family planning'),
  p('conductas', 'Seguimiento de la salud', 'Health care supervision'),
  p('conductas', 'Esquema de medicación', 'Medication regimen'),
];

/** Modificador de tipo: coincide con TipoDiagnostico del modelo común. */
export const MODIFICADORES_TIPO = [
  { id: 'promocion', nombre: 'Promoción de la salud', original: 'Health promotion' },
  { id: 'riesgo', nombre: 'Potencial (riesgo)', original: 'Potential' },
  { id: 'real', nombre: 'Real', original: 'Actual' },
] as const;

/** Modificador de alcance: a quién se refiere el problema. */
export const MODIFICADORES_ALCANCE = [
  { id: 'individual', nombre: 'Individual', original: 'Individual' },
  { id: 'familiar', nombre: 'Familiar', original: 'Family' },
  { id: 'comunitario', nombre: 'Comunitario', original: 'Community' },
] as const;
