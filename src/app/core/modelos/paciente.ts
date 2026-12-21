import { Herida } from './herida';

/**
 * Ficha del paciente de Mi guardia (AMBO-247 a 253). Se guarda cifrada en el teléfono y lleva solo un
 * identificador mínimo: iniciales o alias, edad, sexo, sector y cama. Nunca nombre completo, DNI ni fotos.
 */

export type Sexo = 'F' | 'M' | 'X';
export const SEXOS: { valor: Sexo; texto: string }[] = [
  { valor: 'F', texto: 'Femenino' },
  { valor: 'M', texto: 'Masculino' },
  { valor: 'X', texto: 'Otro o sin dato' },
];

export type UnidadEdad = 'años' | 'meses' | 'días';
export const UNIDADES_EDAD: UnidadEdad[] = ['años', 'meses', 'días'];

export type EstadoFicha = 'activa' | 'archivada';

/** Secciones de texto libre de la ficha (AMBO-248). */
export interface SeccionesFicha {
  antecedentes: string;
  alergias: string;
  indicaciones: string;
  estudios: string;
  notas: string;
}

export const SECCIONES_FICHA: { id: keyof SeccionesFicha; titulo: string }[] = [
  { id: 'antecedentes', titulo: 'Antecedentes' },
  { id: 'alergias', titulo: 'Alergias' },
  { id: 'indicaciones', titulo: 'Indicaciones' },
  { id: 'estudios', titulo: 'Estudios' },
  { id: 'notas', titulo: 'Notas' },
];

/** Una nota del registro de enfermería (AMBO-253). */
export interface NotaEnfermeria {
  id: string;
  /** Fecha y hora ISO. */
  fecha: string;
  texto: string;
}

/** Escala aplicada y guardada en la ficha (AMBO-252). */
export interface EscalaAplicada {
  id: string;
  fecha: string;
  escalaId: string;
  titulo: string;
  puntaje: number;
  maximo: number;
  interpretacion: string;
}

/** Balance del turno guardado en la ficha (AMBO-252). */
export interface BalanceGuardado {
  id: string;
  fecha: string;
  ingresos: number;
  egresos: number;
  /** Con signo, ej.: "+500 ml". */
  texto: string;
}

/** Tarea o control con hora (AMBO-255). */
export interface Tarea {
  id: string;
  /** "HH:MM", 24 h. */
  hora: string;
  texto: string;
  hecha: boolean;
}

export type Prioridad = 'alta' | 'media' | 'baja';
export const PRIORIDADES: { id: Prioridad; texto: string }[] = [
  { id: 'alta', texto: 'Alta' },
  { id: 'media', texto: 'Media' },
  { id: 'baja', texto: 'Baja' },
];

export interface FichaPaciente {
  identificador: string;
  edad: number | null;
  unidadEdad: UnidadEdad;
  sexo: Sexo;
  sector: string;
  cama: string;
  estado: EstadoFicha;
  secciones: SeccionesFicha;
  registro: NotaEnfermeria[];
  /** Escalas aplicadas (AMBO-252). Opcional: las fichas viejas no lo tienen. */
  escalas?: EscalaAplicada[];
  /** Balances guardados (AMBO-252). */
  balances?: BalanceGuardado[];
  /** Prioridad que define el profesional (AMBO-260). La app no la calcula. */
  prioridad?: Prioridad | null;
  /** Etiquetas propias asignadas (AMBO-262). */
  etiquetas?: string[];
  /** Heridas con su evolución (AMBO-263). */
  heridas?: Herida[];
  /** Tareas y controles del turno (AMBO-255). */
  tareas?: Tarea[];
  /** Cuándo se archivó (al alta o a mano). Desde ahí corre el borrado automático (AMBO-251). */
  archivadaEl?: string | null;
}

/** Lo que se completa en el formulario de la ficha. */
export type DatosFicha = Pick<FichaPaciente, 'identificador' | 'edad' | 'unidadEdad' | 'sexo' | 'sector' | 'cama' | 'secciones'>;

export const MAX_IDENTIFICADOR = 12;

export function seccionesVacias(): SeccionesFicha {
  return { antecedentes: '', alergias: '', indicaciones: '', estudios: '', notas: '' };
}

export function datosVacios(): DatosFicha {
  return { identificador: '', edad: null, unidadEdad: 'años', sexo: 'X', sector: '', cama: '', secciones: seccionesVacias() };
}

/** true si el texto tiene un número de 6 dígitos o más (con o sin puntos): DNI, historia clínica, etc. */
export function pareceDocumento(texto: string): boolean {
  return /\d{6,}/.test(texto.replace(/(\d)[.\s-](?=\d)/g, '$1'));
}

/** true si parece un nombre y apellido: dos palabras o más de tres letras o más. */
export function pareceNombreCompleto(texto: string): boolean {
  const palabras = texto
    .trim()
    .split(/\s+/)
    .filter((p) => /^\p{L}{3,}$/u.test(p));
  return palabras.length >= 2;
}

export function problemasDeIdentificador(identificador: string): string[] {
  const id = identificador.trim();
  if (!id) return ['Falta el identificador: usá iniciales o un alias.'];
  const problemas: string[] = [];
  if (id.length > MAX_IDENTIFICADOR) problemas.push(`Usá iniciales o un alias corto (hasta ${MAX_IDENTIFICADOR} caracteres).`);
  if (pareceDocumento(id)) problemas.push('No cargues el DNI ni otros números de documento.');
  if (pareceNombreCompleto(id)) problemas.push('Parece un nombre completo: usá iniciales o un alias.');
  return problemas;
}

/** Problemas que impiden guardar la ficha. Lista vacía = se puede guardar. */
export function problemasDeFicha(d: DatosFicha): string[] {
  const problemas = problemasDeIdentificador(d.identificador);
  if (d.edad !== null && (!Number.isInteger(d.edad) || d.edad < 0 || d.edad > 130)) {
    problemas.push('La edad tiene que ser un número entero entre 0 y 130.');
  }
  if (!d.sector.trim()) problemas.push('Falta el sector.');
  if (!d.cama.trim()) problemas.push('Falta la cama.');
  const textos: [string, string][] = [
    ['Sector', d.sector],
    ['Cama', d.cama],
    ...SECCIONES_FICHA.map((s): [string, string] => [s.titulo, d.secciones[s.id]]),
  ];
  for (const [campo, texto] of textos) {
    if (pareceDocumento(texto)) problemas.push(`En "${campo}" hay un número que parece un documento: sacalo.`);
  }
  return problemas;
}

/** Limpia espacios de los datos del formulario. */
export function normalizar(d: DatosFicha): DatosFicha {
  const secciones = seccionesVacias();
  for (const s of SECCIONES_FICHA) secciones[s.id] = d.secciones[s.id].trim();
  return { ...d, identificador: d.identificador.trim(), sector: d.sector.trim(), cama: d.cama.trim(), secciones };
}

/** "34 años · F" o "3 meses · M". */
export function resumenEdadSexo(f: Pick<FichaPaciente, 'edad' | 'unidadEdad' | 'sexo'>): string {
  const partes: string[] = [];
  if (f.edad !== null) partes.push(`${f.edad} ${f.edad === 1 ? f.unidadEdad.replace(/es$|s$/, '') : f.unidadEdad}`);
  partes.push(f.sexo === 'X' ? 'sexo sin dato' : f.sexo);
  return partes.join(' · ');
}

/** Notas del registro en orden cronológico (la más vieja primero). */
export function ordenarRegistro(notas: NotaEnfermeria[]): NotaEnfermeria[] {
  return [...notas].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Orden de la guardia: por sector y después por cama, con números en orden natural. */
export function compararUbicacion(a: Pick<FichaPaciente, 'sector' | 'cama'>, b: Pick<FichaPaciente, 'sector' | 'cama'>): number {
  const opciones = { numeric: true, sensitivity: 'base' } as const;
  return a.sector.localeCompare(b.sector, 'es', opciones) || a.cama.localeCompare(b.cama, 'es', opciones);
}

/** Id corto y único para fichas y notas. */
export function nuevoId(): string {
  const azar = new Uint8Array(6);
  crypto.getRandomValues(azar);
  return Date.now().toString(36) + '-' + Array.from(azar, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Opciones al dar de alta (AMBO-250). */
export type OpcionAlta = 'archivar' | 'caso' | 'borrar';
export const OPCIONES_ALTA: { id: OpcionAlta; titulo: string; detalle: string }[] = [
  { id: 'archivar', titulo: 'Archivar', detalle: 'Queda en Archivadas hasta que se borre sola según el plazo de Ajustes.' },
  { id: 'caso', titulo: 'Guardar como caso anónimo', detalle: 'Se guarda sin identificador, cama ni fechas, y se borra la ficha.' },
  { id: 'borrar', titulo: 'Borrar', detalle: 'Se borra la ficha y todo lo que tiene.' },
];

/** Caso de estudio anónimo (AMBO-250): sin identificador, cama ni fechas; los tiempos son relativos. */
export interface CasoAnonimo {
  edad: number | null;
  unidadEdad: UnidadEdad;
  sexo: Sexo;
  sector: string;
  secciones: SeccionesFicha;
  /** Minutos desde el primer registro. */
  registro: { minutos: number; texto: string }[];
  escalas: { minutos: number; titulo: string; puntaje: number; maximo: number; interpretacion: string }[];
  balances: { minutos: number; ingresos: number; egresos: number; texto: string }[];
}

/** Convierte la ficha en un caso anónimo: saca identificador, cama y fechas. */
export function anonimizar(f: FichaPaciente): CasoAnonimo {
  const escalas = f.escalas ?? [];
  const balances = f.balances ?? [];
  const fechas = [...f.registro, ...escalas, ...balances].map((x) => Date.parse(x.fecha)).filter((n) => !Number.isNaN(n));
  const inicio = fechas.length ? Math.min(...fechas) : 0;
  const minutos = (fecha: string) => Math.max(0, Math.round((Date.parse(fecha) - inicio) / 60000));
  return {
    edad: f.edad,
    unidadEdad: f.unidadEdad,
    sexo: f.sexo,
    sector: f.sector,
    secciones: { ...f.secciones },
    registro: ordenarRegistro(f.registro).map((n) => ({ minutos: minutos(n.fecha), texto: n.texto })),
    escalas: [...escalas]
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((e) => ({ minutos: minutos(e.fecha), titulo: e.titulo, puntaje: e.puntaje, maximo: e.maximo, interpretacion: e.interpretacion })),
    balances: [...balances]
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((b) => ({ minutos: minutos(b.fecha), ingresos: b.ingresos, egresos: b.egresos, texto: b.texto })),
  };
}

/** "+2 h 30 min" desde el inicio del caso. */
export function tiempoRelativo(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `+${m} min`;
  return m ? `+${h} h ${m} min` : `+${h} h`;
}

/** true si la ficha archivada ya pasó el plazo de borrado (AMBO-251). dias null = nunca. */
export function vencida(f: Pick<FichaPaciente, 'estado' | 'archivadaEl'>, dias: number | null, ahora: string): boolean {
  if (dias === null || f.estado !== 'archivada' || !f.archivadaEl) return false;
  return Date.parse(ahora) - Date.parse(f.archivadaEl) >= dias * 24 * 60 * 60 * 1000;
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export function problemasDeTarea(hora: string, texto: string): string[] {
  const problemas: string[] = [];
  if (!HORA.test(hora)) problemas.push('Poné la hora con el formato 08:30.');
  if (!texto.trim()) problemas.push('Escribí la tarea.');
  if (pareceDocumento(texto)) problemas.push('La tarea tiene un número que parece un documento: sacalo.');
  return problemas;
}

/** Tareas de una ficha por hora; a igual hora, las pendientes primero. */
export function ordenarTareas(tareas: Tarea[]): Tarea[] {
  return [...tareas].sort((a, b) => a.hora.localeCompare(b.hora) || Number(a.hecha) - Number(b.hecha));
}

/** Una tarea en la lista de toda la guardia, con la ubicación del paciente. */
export interface TareaDeGuardia {
  fichaId: string;
  identificador: string;
  ubicacion: string;
  tarea: Tarea;
}

export function tareasDeGuardia(fichas: { id: string; datos: FichaPaciente }[]): TareaDeGuardia[] {
  return fichas
    .flatMap((r) =>
      (r.datos.tareas ?? []).map((tarea) => ({
        fichaId: r.id,
        identificador: r.datos.identificador,
        ubicacion: `${r.datos.sector} · cama ${r.datos.cama}`,
        tarea,
      })),
    )
    .sort((a, b) => a.tarea.hora.localeCompare(b.tarea.hora) || Number(a.tarea.hecha) - Number(b.tarea.hecha));
}

/**
 * Texto del recordatorio (AMBO-256). Nunca lleva datos del paciente: solo la cantidad de tareas.
 * null si no hay pendientes.
 */
export function textoRecordatorio(pendientes: number): string | null {
  if (pendientes <= 0) return null;
  return pendientes === 1 ? 'Tenés 1 tarea pendiente' : `Tenés ${pendientes} tareas pendientes`;
}

/** Opciones del cierre de guardia (AMBO-259). */
export type OpcionCierre = 'archivar' | 'borrar';

/** Una sección del pase ISBAR (AMBO-257). */
export interface SeccionIsbar {
  letra: 'I' | 'S' | 'B' | 'A' | 'R';
  titulo: string;
  lineas: string[];
}

export interface PasePaciente {
  ubicacion: string;
  secciones: SeccionIsbar[];
}

const hora = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Arma el pase de guardia con estructura ISBAR desde la ficha y el registro (AMBO-257).
 * Por defecto no incluye el identificador: el paciente queda como "Paciente N" (AMBO-258).
 */
export function armarPase(f: FichaPaciente, numero: number, incluirIdentificador = false): PasePaciente {
  const notas = ordenarRegistro(f.registro);
  const ultima = notas.at(-1);
  const anteriores = notas.slice(0, -1);
  const balance = [...(f.balances ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha)).at(-1);
  const pendientes = ordenarTareas(f.tareas ?? []).filter((t) => !t.hecha);
  const quien = incluirIdentificador ? f.identificador : `Paciente ${numero}`;
  const conTexto = (lineas: (string | false | undefined)[]) => lineas.filter((l): l is string => !!l);

  return {
    ubicacion: `${f.sector} · cama ${f.cama}`,
    secciones: [
      {
        letra: 'I',
        titulo: 'Identificación',
        lineas: [`${quien} · ${resumenEdadSexo(f)}`, `${f.sector} · cama ${f.cama}`],
      },
      {
        letra: 'S',
        titulo: 'Situación',
        lineas: ultima ? [`${hora(ultima.fecha)} ${ultima.texto}`.trim()] : ['Sin notas en el registro.'],
      },
      {
        letra: 'B',
        titulo: 'Antecedentes',
        lineas: conTexto([
          f.secciones.antecedentes && `Antecedentes: ${f.secciones.antecedentes}`,
          `Alergias: ${f.secciones.alergias || 'sin dato'}`,
          f.secciones.estudios && `Estudios: ${f.secciones.estudios}`,
        ]),
      },
      {
        letra: 'A',
        titulo: 'Evaluación',
        lineas: conTexto([
          ...ultimasEscalas(f).map(
            (e) => `${e.titulo}: ${e.puntaje} de ${e.maximo}${e.interpretacion ? ` (${e.interpretacion})` : ''}`,
          ),
          balance && `Balance: ${balance.texto}`,
          f.secciones.notas && `Notas: ${f.secciones.notas}`,
          ...anteriores.map((n) => `${hora(n.fecha)} ${n.texto}`.trim()),
        ]),
      },
      {
        letra: 'R',
        titulo: 'Recomendación',
        lineas: conTexto([
          f.secciones.indicaciones && `Indicaciones: ${f.secciones.indicaciones}`,
          ...pendientes.map((t) => `Pendiente ${t.hora}: ${t.texto}`),
        ]),
      },
    ],
  };
}

/** El pase como texto para copiar o compartir (AMBO-258). */
export function textoPase(pases: PasePaciente[]): string {
  const bloques = pases.map((p) =>
    p.secciones
      .map((s) => `${s.letra} · ${s.titulo}\n${(s.lineas.length ? s.lineas : ['—']).map((l) => `  ${l}`).join('\n')}`)
      .join('\n'),
  );
  return ['Pase de guardia (ISBAR)', ...bloques].join('\n\n');
}

export const MAX_ETIQUETA = 20;

export function problemasDeEtiqueta(nombre: string, existentes: string[]): string[] {
  const n = nombre.trim();
  if (!n) return ['Escribí el nombre de la etiqueta.'];
  const problemas: string[] = [];
  if (n.length > MAX_ETIQUETA) problemas.push(`Hasta ${MAX_ETIQUETA} caracteres.`);
  if (pareceDocumento(n)) problemas.push('La etiqueta no puede tener números de documento.');
  if (existentes.some((e) => e.toLocaleLowerCase('es') === n.toLocaleLowerCase('es'))) problemas.push('Esa etiqueta ya existe.');
  return problemas;
}

/** Filtros de la guardia (AMBO-260 a 262). Vacío = sin filtrar. */
export interface FiltrosGuardia {
  prioridad: Prioridad | 'sin' | '';
  etiqueta: string;
  /** Id de la escala aplicada y categoría (texto de la interpretación de la propia escala). */
  escalaId: string;
  categoria: string;
}

export const SIN_FILTROS: FiltrosGuardia = { prioridad: '', etiqueta: '', escalaId: '', categoria: '' };

/** Última aplicación de cada escala de la ficha. */
export function ultimasEscalas(f: Pick<FichaPaciente, 'escalas'>): EscalaAplicada[] {
  const ultima = new Map<string, EscalaAplicada>();
  for (const e of [...(f.escalas ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha))) ultima.set(e.escalaId, e);
  return [...ultima.values()];
}

/**
 * Filtra las fichas. Por escala usa la categoría de la propia escala (su interpretación) en la última
 * aplicación: la app no calcula ningún riesgo.
 */
export function filtrarGuardia<T extends { datos: FichaPaciente }>(fichas: T[], f: FiltrosGuardia): T[] {
  return fichas.filter(({ datos }) => {
    if (f.prioridad === 'sin' && datos.prioridad) return false;
    if (f.prioridad && f.prioridad !== 'sin' && datos.prioridad !== f.prioridad) return false;
    if (f.etiqueta && !(datos.etiquetas ?? []).includes(f.etiqueta)) return false;
    if (f.escalaId) {
      const e = ultimasEscalas(datos).find((x) => x.escalaId === f.escalaId);
      if (!e) return false;
      if (f.categoria && e.interpretacion !== f.categoria) return false;
    }
    return true;
  });
}

/** Escalas aplicadas en la guardia, con sus categorías vistas, para armar el filtro. */
export function opcionesFiltroEscalas(fichas: { datos: FichaPaciente }[]): { escalaId: string; titulo: string; categorias: string[] }[] {
  const mapa = new Map<string, { titulo: string; categorias: Set<string> }>();
  for (const { datos } of fichas) {
    for (const e of ultimasEscalas(datos)) {
      const item = mapa.get(e.escalaId) ?? { titulo: e.titulo.replace(/\s*\(.*\)$/, ''), categorias: new Set<string>() };
      if (e.interpretacion) item.categorias.add(e.interpretacion);
      mapa.set(e.escalaId, item);
    }
  }
  return [...mapa.entries()].map(([escalaId, v]) => ({ escalaId, titulo: v.titulo, categorias: [...v.categorias].sort() }));
}
