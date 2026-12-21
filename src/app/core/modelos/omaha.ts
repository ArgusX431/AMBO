/**
 * Sistema Omaha: esquema de clasificación de problemas (dominio público).
 * Traducción propia al español de los 4 dominios, los 42 problemas y los
 * modificadores. Se guarda el nombre original en inglés para poder buscarlo
 * en la fuente: https://www.omahasystem.org/problemclassificationscheme
 * Intervenciones: https://www.omahasystem.org/interventionscheme
 * Escala: https://www.omahasystem.org/problemratingscaleforoutcomes
 */

import { CategoriaIntervencion, DiagnosticoEnfermero, NivelResultado, TipoDiagnostico } from './lenguaje-enfermero.model';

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

/** Categorías del esquema de intervenciones, en el orden de CATEGORIAS_INTERVENCION. */
export const CATEGORIAS_OMAHA: { nombre: CategoriaIntervencion; original: string }[] = [
  { nombre: 'Enseñanza, orientación y consejo', original: 'Teaching, Guidance, and Counseling' },
  { nombre: 'Tratamientos y procedimientos', original: 'Treatments and Procedures' },
  { nombre: 'Gestión de casos', original: 'Case Management' },
  { nombre: 'Vigilancia', original: 'Surveillance' },
];

export interface ObjetivoOmaha {
  id: string;
  nombre: string;
  original: string;
}

/** Objetivos (targets) de intervención: los 75 del esquema más "otro", en el orden de la fuente. */
export const OBJETIVOS_OMAHA: ObjetivoOmaha[] = [
  { id: 'obj-anatomy-physiology', nombre: 'Anatomía y fisiología', original: 'anatomy/physiology' },
  { id: 'obj-anger-management', nombre: 'Manejo del enojo', original: 'anger management' },
  { id: 'obj-behavior-modification', nombre: 'Modificación de conductas', original: 'behavior modification' },
  { id: 'obj-bladder-care', nombre: 'Cuidado de la vejiga', original: 'bladder care' },
  { id: 'obj-bonding-attachment', nombre: 'Vínculo y apego', original: 'bonding/attachment' },
  { id: 'obj-bowel-care', nombre: 'Cuidado intestinal', original: 'bowel care' },
  { id: 'obj-cardiac-care', nombre: 'Cuidado cardíaco', original: 'cardiac care' },
  { id: 'obj-caretaking-parenting-skills', nombre: 'Habilidades de cuidado y crianza', original: 'caretaking/parenting skills' },
  { id: 'obj-cast-care', nombre: 'Cuidado del yeso', original: 'cast care' },
  { id: 'obj-communication', nombre: 'Comunicación', original: 'communication' },
  { id: 'obj-community-outreach-worker-services', nombre: 'Servicios de agentes comunitarios', original: 'community outreach worker services' },
  { id: 'obj-continuity-of-care', nombre: 'Continuidad del cuidado', original: 'continuity of care' },
  { id: 'obj-coping-skills', nombre: 'Estrategias de afrontamiento', original: 'coping skills' },
  { id: 'obj-day-care-respite', nombre: 'Centro de día y relevo del cuidador', original: 'day care/respite' },
  { id: 'obj-dietary-management', nombre: 'Manejo de la dieta', original: 'dietary management' },
  { id: 'obj-discipline', nombre: 'Límites y disciplina', original: 'discipline' },
  { id: 'obj-dressing-change-wound-care', nombre: 'Cambio de apósitos y cuidado de heridas', original: 'dressing change/wound care' },
  { id: 'obj-durable-medical-equipment', nombre: 'Equipamiento médico duradero', original: 'durable medical equipment' },
  { id: 'obj-education', nombre: 'Educación', original: 'education' },
  { id: 'obj-employment', nombre: 'Empleo', original: 'employment' },
  { id: 'obj-end-of-life-care', nombre: 'Cuidados al final de la vida', original: 'end-of-life care' },
  { id: 'obj-environment', nombre: 'Entorno', original: 'environment' },
  { id: 'obj-exercises', nombre: 'Ejercicios', original: 'exercises' },
  { id: 'obj-family-planning-care', nombre: 'Cuidados de planificación familiar', original: 'family planning care' },
  { id: 'obj-feeding-procedures', nombre: 'Procedimientos de alimentación', original: 'feeding procedures' },
  { id: 'obj-finances', nombre: 'Economía', original: 'finances' },
  { id: 'obj-gait-training', nombre: 'Entrenamiento de la marcha', original: 'gait training' },
  { id: 'obj-genetics', nombre: 'Genética', original: 'genetics' },
  { id: 'obj-growth-development-care', nombre: 'Cuidados del crecimiento y desarrollo', original: 'growth/development care' },
  { id: 'obj-home', nombre: 'Hogar', original: 'home' },
  { id: 'obj-homemaking-housekeeping', nombre: 'Tareas del hogar', original: 'homemaking/housekeeping' },
  { id: 'obj-infection-precautions', nombre: 'Precauciones contra infecciones', original: 'infection precautions' },
  { id: 'obj-interaction', nombre: 'Interacción', original: 'interaction' },
  { id: 'obj-interpreter-translator-services', nombre: 'Servicios de intérprete o traductor', original: 'interpreter/translator services' },
  { id: 'obj-laboratory-findings', nombre: 'Resultados de laboratorio', original: 'laboratory findings' },
  { id: 'obj-legal-system', nombre: 'Sistema legal', original: 'legal system' },
  { id: 'obj-medical-dental-care', nombre: 'Atención médica y odontológica', original: 'medical/dental care' },
  { id: 'obj-medication-action-side-effects', nombre: 'Acción y efectos adversos de la medicación', original: 'medication action/side effects' },
  { id: 'obj-medication-administration', nombre: 'Administración de medicación', original: 'medication administration' },
  { id: 'obj-medication-coordination-ordering', nombre: 'Coordinación y pedido de medicación', original: 'medication coordination/ordering' },
  { id: 'obj-medication-prescription', nombre: 'Prescripción de medicación', original: 'medication prescription' },
  { id: 'obj-medication-set-up', nombre: 'Preparación de la medicación', original: 'medication set-up' },
  { id: 'obj-mobility-transfers', nombre: 'Movilidad y traslados', original: 'mobility/transfers' },
  { id: 'obj-nursing-care', nombre: 'Cuidados de enfermería', original: 'nursing care' },
  { id: 'obj-nutritionist-care', nombre: 'Atención nutricional', original: 'nutritionist care' },
  { id: 'obj-occupational-therapy-care', nombre: 'Terapia ocupacional', original: 'occupational therapy care' },
  { id: 'obj-ostomy-care', nombre: 'Cuidado de ostomías', original: 'ostomy care' },
  { id: 'obj-other-community-resources', nombre: 'Otros recursos de la comunidad', original: 'other community resources' },
  { id: 'obj-paraprofessional-aide-care', nombre: 'Asistentes y auxiliares', original: 'paraprofessional/aide care' },
  { id: 'obj-personal-hygiene', nombre: 'Higiene personal', original: 'personal hygiene' },
  { id: 'obj-physical-therapy-care', nombre: 'Kinesiología', original: 'physical therapy care' },
  { id: 'obj-positioning', nombre: 'Posicionamiento', original: 'positioning' },
  { id: 'obj-recreational-therapy-care', nombre: 'Terapia recreativa', original: 'recreational therapy care' },
  { id: 'obj-relaxation-breathing-techniques', nombre: 'Técnicas de relajación y respiración', original: 'relaxation/breathing techniques' },
  { id: 'obj-respiratory-care', nombre: 'Cuidado respiratorio', original: 'respiratory care' },
  { id: 'obj-respiratory-therapy-care', nombre: 'Terapia respiratoria', original: 'respiratory therapy care' },
  { id: 'obj-rest-sleep', nombre: 'Descanso y sueño', original: 'rest/sleep' },
  { id: 'obj-safety', nombre: 'Seguridad', original: 'safety' },
  { id: 'obj-screening-procedures', nombre: 'Procedimientos de tamizaje', original: 'screening procedures' },
  { id: 'obj-sickness-injury-care', nombre: 'Cuidado de enfermedades y lesiones', original: 'sickness/injury care' },
  { id: 'obj-signs-symptoms-mental-emotional', nombre: 'Signos y síntomas mentales o emocionales', original: 'signs/symptoms-mental/emotional' },
  { id: 'obj-signs-symptoms-physical', nombre: 'Signos y síntomas físicos', original: 'signs/symptoms-physical' },
  { id: 'obj-skin-care', nombre: 'Cuidado de la piel', original: 'skin care' },
  { id: 'obj-social-work-counseling-care', nombre: 'Trabajo social y consejería', original: 'social work/counseling care' },
  { id: 'obj-specimen-collection', nombre: 'Toma de muestras', original: 'specimen collection' },
  { id: 'obj-speech-and-language-pathology-care', nombre: 'Fonoaudiología', original: 'speech and language pathology care' },
  { id: 'obj-spiritual-care', nombre: 'Cuidado espiritual', original: 'spiritual care' },
  { id: 'obj-stimulation-nurturance', nombre: 'Estimulación y contención', original: 'stimulation/nurturance' },
  { id: 'obj-stress-management', nombre: 'Manejo del estrés', original: 'stress management' },
  { id: 'obj-substance-use-cessation', nombre: 'Abandono del consumo de sustancias', original: 'substance use cessation' },
  { id: 'obj-supplies', nombre: 'Insumos', original: 'supplies' },
  { id: 'obj-support-group', nombre: 'Grupo de apoyo', original: 'support group' },
  { id: 'obj-support-system', nombre: 'Red de apoyo', original: 'support system' },
  { id: 'obj-transportation', nombre: 'Transporte', original: 'transportation' },
  { id: 'obj-wellness', nombre: 'Bienestar', original: 'wellness' },
  { id: 'obj-other', nombre: 'Otro', original: 'other' },
];

export type ConceptoEscalaOmaha = 'conocimiento' | 'conducta' | 'estado';

export interface EscalaOmaha {
  concepto: ConceptoEscalaOmaha;
  nombre: string;
  original: string;
  /** Qué mide, con palabras propias. */
  mide: string;
  niveles: NivelResultado[];
  /** Anclas originales en inglés, del 1 al 5. */
  originales: string[];
}

/** Escala de resultados (Conocimiento, Conducta y Estado), de 1 (peor) a 5 (mejor). */
export const ESCALA_CCE: EscalaOmaha[] = [
  {
    concepto: 'conocimiento',
    nombre: 'Conocimiento',
    original: 'Knowledge',
    mide: 'Lo que la persona sabe y entiende sobre el problema.',
    niveles: [
      { valor: 1, texto: 'Sin conocimiento' },
      { valor: 2, texto: 'Conocimiento mínimo' },
      { valor: 3, texto: 'Conocimiento básico' },
      { valor: 4, texto: 'Conocimiento adecuado' },
      { valor: 5, texto: 'Conocimiento superior' },
    ],
    originales: ['No knowledge', 'Minimal knowledge', 'Basic knowledge', 'Adequate knowledge', 'Superior knowledge'],
  },
  {
    concepto: 'conducta',
    nombre: 'Conducta',
    original: 'Behavior',
    mide: 'Lo que la persona hace: si sus acciones son las adecuadas para la situación.',
    niveles: [
      { valor: 1, texto: 'Conducta no adecuada' },
      { valor: 2, texto: 'Conducta rara vez adecuada' },
      { valor: 3, texto: 'Conducta a veces adecuada' },
      { valor: 4, texto: 'Conducta casi siempre adecuada' },
      { valor: 5, texto: 'Conducta siempre adecuada' },
    ],
    originales: [
      'Not appropriate behavior',
      'Rarely appropriate behavior',
      'Inconsistently appropriate behavior',
      'Usually appropriate behavior',
      'Consistently appropriate behavior',
    ],
  },
  {
    concepto: 'estado',
    nombre: 'Estado',
    original: 'Status',
    mide: 'Cómo está la persona según los signos y síntomas del problema.',
    niveles: [
      { valor: 1, texto: 'Signos y síntomas extremos' },
      { valor: 2, texto: 'Signos y síntomas graves' },
      { valor: 3, texto: 'Signos y síntomas moderados' },
      { valor: 4, texto: 'Signos y síntomas mínimos' },
      { valor: 5, texto: 'Sin signos ni síntomas' },
    ],
    originales: [
      'Extreme signs/symptoms',
      'Severe signs/symptoms',
      'Moderate signs/symptoms',
      'Minimal signs/symptoms',
      'No signs/symptoms',
    ],
  },
];

/** Forma de assets/lenguaje/omaha.json: los mismos datos de este archivo, para cargarlos en pantalla. */
export interface PaqueteOmaha {
  sistema: 'Omaha';
  version: number;
  fecha: string;
  autor: string;
  fuente: string;
  enlaces: string[];
  dominios: { id: DominioOmaha; nombre: string; original: string; descripcion: string }[];
  modificadoresTipo: { id: string; nombre: string; original: string }[];
  modificadoresAlcance: { id: string; nombre: string; original: string }[];
  problemas: ProblemaOmaha[];
  categorias: { nombre: CategoriaIntervencion; original: string }[];
  objetivos: ObjetivoOmaha[];
  escala: EscalaOmaha[];
}

/** Separa un texto en líneas no vacías (una causa o un signo por línea). */
export function lineas(texto: string): string[] {
  return texto
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean);
}

/**
 * Arma un diagnóstico con formato de enunciado enfermero (r/c, m/p; real, riesgo o promoción)
 * a partir de un problema Omaha. El título lo escribe la persona con sus palabras; si lo deja
 * vacío se usa el nombre del problema Omaha. No usa etiquetas NANDA.
 */
export function diagnosticoDesdeOmaha(
  problema: ProblemaOmaha,
  dominioNombre: string,
  tipo: TipoDiagnostico,
  titulo: string,
  relacionadoCon: string[],
  manifestadoPor: string[],
): DiagnosticoEnfermero {
  return {
    id: `${problema.id}-${tipo}`,
    sistema: 'Omaha',
    titulo: titulo.trim() || problema.nombre,
    tipo,
    dominio: dominioNombre,
    relacionadoCon,
    manifestadoPor: tipo === 'riesgo' ? [] : manifestadoPor,
  };
}
