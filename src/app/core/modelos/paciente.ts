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
