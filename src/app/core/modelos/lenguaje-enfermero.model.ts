/**
 * Modelo común para el lenguaje enfermero: diagnóstico o problema, resultado
 * (escala de 1 a 5) e intervenciones. Sirve igual para un enunciado con la
 * estructura de diagnóstico enfermero (sistema "NANDA") y para un problema del
 * sistema Omaha. Ver docs/lenguaje-enfermero.md.
 *
 * Los títulos se escriben con palabras propias: no se copian etiquetas,
 * definiciones ni códigos de clasificaciones con derechos de autor.
 */

/** Sistema de referencia del diagnóstico o problema. */
export type SistemaLenguaje = 'NANDA' | 'Omaha';

/** Tipo de enunciado: problema presente, riesgo o promoción de la salud. */
export type TipoDiagnostico = 'real' | 'riesgo' | 'promocion';

/** Categorías de intervención del sistema Omaha. */
export const CATEGORIAS_INTERVENCION = [
  'Enseñanza, orientación y consejo',
  'Tratamientos y procedimientos',
  'Gestión de casos',
  'Vigilancia',
] as const;
export type CategoriaIntervencion = (typeof CATEGORIAS_INTERVENCION)[number];

/** Diagnóstico enfermero o problema Omaha. */
export interface DiagnosticoEnfermero {
  id: string;
  sistema: SistemaLenguaje;
  /** Título con palabras propias, sin "Riesgo de" ni prefijos: los agrega el enunciado. */
  titulo: string;
  tipo: TipoDiagnostico;
  /** Dominio (NANDA) o área (Omaha: ambiental, psicosocial, fisiológica, conductas de salud). */
  dominio: string;
  /** "r/c": factores relacionados (real) o factores de riesgo (riesgo). */
  relacionadoCon: string[];
  /** "m/p": características que lo muestran (real y promoción). En riesgo va vacío. */
  manifestadoPor: string[];
}

/** Un nivel de la escala de resultado. Siempre del 1 (peor) al 5 (mejor). */
export interface NivelResultado {
  valor: 1 | 2 | 3 | 4 | 5;
  texto: string;
}

/** Resultado esperado, medido con una escala de 1 a 5. */
export interface ResultadoEnfermero {
  id: string;
  titulo: string;
  indicadores: string[];
  escala: NivelResultado[];
}

/** Intervención con sus actividades. */
export interface IntervencionEnfermera {
  id: string;
  titulo: string;
  actividades: string[];
  /** Solo para el sistema Omaha. */
  categoria?: CategoriaIntervencion;
}

/** Un plan: diagnóstico, resultado con puntaje inicial y meta, e intervenciones. */
export interface PlanCuidados {
  diagnostico: DiagnosticoEnfermero;
  resultado: ResultadoEnfermero;
  puntajeInicial: NivelResultado['valor'];
  puntajeMeta: NivelResultado['valor'];
  intervenciones: IntervencionEnfermera[];
}

/** Escala genérica de 1 a 5 para cuando el resultado no trae una propia. */
export const ESCALA_GENERICA: NivelResultado[] = [
  { valor: 1, texto: 'Gravemente comprometido' },
  { valor: 2, texto: 'Sustancialmente comprometido' },
  { valor: 3, texto: 'Moderadamente comprometido' },
  { valor: 4, texto: 'Levemente comprometido' },
  { valor: 5, texto: 'No comprometido' },
];

function lista(items: string[]): string {
  const limpios = items.map((i) => i.trim()).filter(Boolean);
  if (limpios.length <= 1) return limpios.join('');
  return `${limpios.slice(0, -1).join(', ')} y ${limpios[limpios.length - 1]}`;
}

/**
 * Arma el enunciado del diagnóstico:
 * - real: "<título> r/c <factores> m/p <características>"
 * - riesgo: "Riesgo de <título> r/c <factores de riesgo>"
 * - promoción: "Disposición para mejorar <título> m/p <características>"
 */
export function enunciado(d: DiagnosticoEnfermero): string {
  const titulo = d.titulo.trim();
  const rc = lista(d.relacionadoCon);
  const mp = lista(d.manifestadoPor);
  switch (d.tipo) {
    case 'riesgo':
      return `Riesgo de ${minusculaInicial(titulo)}${rc ? ` r/c ${rc}` : ''}`;
    case 'promocion':
      return `Disposición para mejorar ${minusculaInicial(titulo)}${mp ? ` m/p ${mp}` : ''}`;
    default:
      return `${titulo}${rc ? ` r/c ${rc}` : ''}${mp ? ` m/p ${mp}` : ''}`;
  }
}

function minusculaInicial(t: string): string {
  return t.charAt(0).toLowerCase() + t.slice(1);
}

/** Problemas de forma de un diagnóstico; lista vacía si está bien. */
export function problemasDeDiagnostico(d: DiagnosticoEnfermero): string[] {
  const p: string[] = [];
  if (!d.id.trim()) p.push('Falta el id');
  if (!d.titulo.trim()) p.push('Falta el título');
  if (/^(riesgo de|disposición para mejorar)\b/i.test(d.titulo.trim())) {
    p.push('El título no lleva el prefijo: lo agrega el enunciado');
  }
  if (d.tipo === 'real') {
    if (d.relacionadoCon.length === 0) p.push('Un diagnóstico real necesita al menos un factor relacionado (r/c)');
    if (d.manifestadoPor.length === 0) p.push('Un diagnóstico real necesita al menos una característica (m/p)');
  }
  if (d.tipo === 'riesgo') {
    if (d.relacionadoCon.length === 0) p.push('Un riesgo necesita al menos un factor de riesgo');
    if (d.manifestadoPor.length > 0) p.push('Un riesgo no lleva características (m/p): todavía no pasó');
  }
  if (d.tipo === 'promocion' && d.manifestadoPor.length === 0) {
    p.push('Una promoción necesita al menos una característica (m/p)');
  }
  return p;
}

/** Problemas de forma de una escala de resultado: tiene que ir del 1 al 5, sin huecos. */
export function problemasDeEscala(escala: NivelResultado[]): string[] {
  const valores = escala.map((n) => n.valor).sort();
  const p: string[] = [];
  if (valores.join() !== '1,2,3,4,5') p.push('La escala tiene que tener los niveles 1, 2, 3, 4 y 5, una vez cada uno');
  if (escala.some((n) => !n.texto.trim())) p.push('Cada nivel necesita un texto');
  return p;
}

/** Problemas de forma de un plan completo. */
export function problemasDePlan(plan: PlanCuidados): string[] {
  const p = [...problemasDeDiagnostico(plan.diagnostico), ...problemasDeEscala(plan.resultado.escala)];
  if (plan.intervenciones.length === 0) p.push('El plan necesita al menos una intervención');
  if (plan.puntajeMeta < plan.puntajeInicial) p.push('La meta no puede ser menor que el puntaje inicial');
  for (const i of plan.intervenciones) {
    if (plan.diagnostico.sistema === 'Omaha' && !i.categoria) p.push(`${i.id}: en Omaha cada intervención lleva categoría`);
    if (plan.diagnostico.sistema === 'NANDA' && i.categoria) p.push(`${i.id}: la categoría es solo para Omaha`);
  }
  return p;
}
