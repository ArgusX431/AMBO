/**
 * Constructor de PAE (AMBO-276 a 279): valoración, diagnóstico, planificación, ejecución y evaluación.
 * Se guarda cifrado en el teléfono (colección "pae").
 */
import {
  DiagnosticoEnfermero,
  IntervencionEnfermera,
  NivelResultado,
  ResultadoEnfermero,
  enunciado,
  problemasDeDiagnostico,
} from './lenguaje-enfermero.model';
import { EscalaAplicada, FichaPaciente, Sexo, UnidadEdad, ordenarRegistro, resumenEdadSexo, ultimasEscalas } from './paciente';

export type ValorEscala = NivelResultado['valor'];
export const VALORES_ESCALA: ValorEscala[] = [1, 2, 3, 4, 5];

export type PasoPae = 'valoracion' | 'diagnostico' | 'planificacion' | 'ejecucion';
export const PASOS_PAE: { id: PasoPae; titulo: string }[] = [
  { id: 'valoracion', titulo: 'Valoración' },
  { id: 'diagnostico', titulo: 'Diagnóstico' },
  { id: 'planificacion', titulo: 'Planificación' },
  { id: 'ejecucion', titulo: 'Ejecución y evaluación' },
];

/** Valoración precargada de la ficha (AMBO-276) más lo que escribe el usuario. */
export interface ValoracionPae {
  identificador: string;
  edad: number | null;
  unidadEdad: UnidadEdad;
  sexo: Sexo;
  sector: string;
  cama: string;
  antecedentes: string;
  alergias: string;
  estudios: string;
  /** Última aplicación de cada escala de la ficha. */
  escalas: EscalaAplicada[];
  /** Datos de valoración escritos por el usuario. */
  datos: string;
}

/** Un diagnóstico con su plan (AMBO-277 a 279). */
export interface ItemPae {
  id: string;
  diagnostico: DiagnosticoEnfermero;
  /** De dónde salió: biblioteca personal u Omaha. */
  origen: 'biblioteca' | 'omaha';
  resultado: ResultadoEnfermero | null;
  puntajeInicial: ValorEscala | null;
  puntajeMeta: ValorEscala | null;
  puntajeEvaluacion: ValorEscala | null;
  intervenciones: IntervencionEnfermera[];
  evaluacion: string;
}

/** Algo hecho durante la ejecución (AMBO-279): una nota o un balance de la ficha, o una nota propia. */
export interface EjecucionPae {
  id: string;
  fecha: string;
  texto: string;
  origen: 'registro' | 'balance' | 'propia';
}

export interface Pae {
  fichaId: string | null;
  /** Copia anónima para estudiar (AMBO-283). */
  caso?: boolean;
  /** PAE de práctica armado desde un caso ficticio (AMBO-308). */
  desdeCaso?: { id: string; titulo: string };
  valoracion: ValoracionPae;
  items: ItemPae[];
  ejecucion: EjecucionPae[];
}

export function valoracionVacia(): ValoracionPae {
  return {
    identificador: '',
    edad: null,
    unidadEdad: 'años',
    sexo: 'X',
    sector: '',
    cama: '',
    antecedentes: '',
    alergias: '',
    estudios: '',
    escalas: [],
    datos: '',
  };
}

/** Precarga la valoración con los datos de la ficha, sin reescribirlos (AMBO-276). Conserva lo escrito. */
export function valoracionDesdeFicha(f: FichaPaciente, datosEscritos = ''): ValoracionPae {
  return {
    identificador: f.identificador,
    edad: f.edad,
    unidadEdad: f.unidadEdad,
    sexo: f.sexo,
    sector: f.sector,
    cama: f.cama,
    antecedentes: f.secciones.antecedentes,
    alergias: f.secciones.alergias,
    estudios: f.secciones.estudios,
    escalas: ultimasEscalas(f),
    datos: datosEscritos,
  };
}

/** Notas del registro y balances de la ficha, para elegir en la ejecución (AMBO-279). */
export function candidatosEjecucion(f: FichaPaciente): EjecucionPae[] {
  const notas = ordenarRegistro(f.registro).map((n) => ({ id: `registro-${n.id}`, fecha: n.fecha, texto: n.texto, origen: 'registro' as const }));
  const balances = (f.balances ?? []).map((b) => ({
    id: `balance-${b.id}`,
    fecha: b.fecha,
    texto: `Balance ${b.texto} (ingresos ${b.ingresos} ml, egresos ${b.egresos} ml)`,
    origen: 'balance' as const,
  }));
  return [...notas, ...balances].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export function nuevoItem(id: string, diagnostico: DiagnosticoEnfermero, origen: ItemPae['origen']): ItemPae {
  return {
    id,
    diagnostico,
    origen,
    resultado: null,
    puntajeInicial: null,
    puntajeMeta: null,
    puntajeEvaluacion: null,
    intervenciones: [],
    evaluacion: '',
  };
}

/** "Sistema: Omaha" o "Sistema: NANDA (biblioteca personal)". */
export function textoSistema(item: Pick<ItemPae, 'diagnostico' | 'origen'>): string {
  return item.diagnostico.sistema === 'Omaha' ? 'Sistema: Omaha' : 'Sistema: formato NANDA, de tu biblioteca personal';
}

/** Texto de un nivel: "3 · Moderadamente comprometido". */
export function textoNivel(resultado: ResultadoEnfermero | null, valor: ValorEscala | null): string {
  if (valor === null) return '—';
  const nivel = resultado?.escala.find((n) => n.valor === valor);
  return nivel ? `${valor} · ${nivel.texto}` : String(valor);
}

/** Lo que falta para que el ítem esté completo. Lista vacía = completo. */
export function problemasDeItem(item: ItemPae): string[] {
  const p = problemasDeDiagnostico(item.diagnostico);
  if (!item.resultado) p.push('Elegí un resultado');
  if (item.puntajeInicial === null) p.push('Falta el puntaje inicial');
  if (item.puntajeMeta === null) p.push('Falta el puntaje meta');
  if (item.puntajeInicial !== null && item.puntajeMeta !== null && item.puntajeMeta < item.puntajeInicial) {
    p.push('La meta no puede ser menor que el puntaje inicial');
  }
  if (!item.intervenciones.length) p.push('Elegí al menos una intervención');
  if (item.diagnostico.sistema === 'Omaha' && item.intervenciones.some((i) => !i.categoria)) {
    p.push('En Omaha cada intervención lleva categoría');
  }
  return p;
}

/** Título de la lista de PAE: sin datos del paciente si se pide anónimo. */
export function tituloPae(p: Pae, anonimo = false): string {
  const quien = p.desdeCaso ? `Caso ficticio: ${p.desdeCaso.titulo}` : p.caso ? 'Caso de estudio' : anonimo || !p.valoracion.identificador ? 'Paciente A' : p.valoracion.identificador;
  const diag = p.items[0] ? enunciado(p.items[0].diagnostico) : 'sin diagnósticos';
  return `${quien} · ${diag}`;
}

export function resumenPaciente(v: ValoracionPae): string {
  return resumenEdadSexo(v);
}

/** Secciones del caso que se precargan: la situación y qué valorar. Los problemas e intervenciones los arma el estudiante. */
export const SECCIONES_PRECARGA_CASO = ['Situación', 'Qué valorar'];

/** Valoración de práctica desde un caso ficticio (AMBO-308). */
export function valoracionDesdeCaso(caso: { titulo: string; cuerpo: { titulo: string; puntos: string[] }[] }): ValoracionPae {
  const partes = caso.cuerpo
    .filter((s) => SECCIONES_PRECARGA_CASO.includes(s.titulo))
    .map((s) => `${s.titulo}:\n${s.puntos.map((x) => `- ${x}`).join('\n')}`);
  return { ...valoracionVacia(), datos: partes.join('\n\n') };
}
