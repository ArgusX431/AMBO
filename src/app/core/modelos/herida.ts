/**
 * Seguimiento de heridas en la ficha del paciente (AMBO-263): evolución escrita con medidas, sin fotos.
 * Los campos siguen el orden del checklist "Valoración de una herida".
 */

export const TIPOS_HERIDA = ['Por presión', 'Quirúrgica', 'Venosa', 'Arterial', 'Pie diabético', 'Traumática', 'Quemadura', 'Otra'] as const;
export type TipoHerida = (typeof TIPOS_HERIDA)[number];

/** Estadios de lesión por presión, como en la pantalla de estadios (NPIAP 2016). */
export const ESTADIOS_LPP = ['Estadio 1', 'Estadio 2', 'Estadio 3', 'Estadio 4', 'No estadificable', 'Lesión de tejidos profundos'] as const;

export const TEJIDOS = ['Granulación', 'Epitelización', 'Esfacelo', 'Necrosis'] as const;
export const CANTIDADES_EXUDADO = ['Nada', 'Poco', 'Moderado', 'Mucho'] as const;
export const TIPOS_EXUDADO = ['Seroso', 'Sanguinolento', 'Seropurulento', 'Purulento'] as const;

/** Un control de la herida en una curación. Medidas en centímetros. */
export interface ControlHerida {
  id: string;
  fecha: string;
  largo: number | null;
  ancho: number | null;
  profundidad: number | null;
  /** Solo para lesiones por presión. */
  estadio: string;
  tejidos: string[];
  exudadoCantidad: string;
  exudadoTipo: string;
  bordesYPiel: string;
  nota: string;
}

export interface Herida {
  id: string;
  ubicacion: string;
  tipo: TipoHerida;
  creada: string;
  controles: ControlHerida[];
}

export type DatosControl = Omit<ControlHerida, 'id' | 'fecha'>;

export function controlVacio(): DatosControl {
  return { largo: null, ancho: null, profundidad: null, estadio: '', tejidos: [], exudadoCantidad: '', exudadoTipo: '', bordesYPiel: '', nota: '' };
}

/** Lee una medida escrita con coma o punto. '' = sin dato; NaN = inválida. */
export function leerMedida(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : Number.NaN;
}

export function problemasDeHerida(ubicacion: string, tipo: string): string[] {
  const problemas: string[] = [];
  if (!ubicacion.trim()) problemas.push('Escribí dónde está la herida.');
  if (ubicacion.trim().length > 60) problemas.push('La ubicación tiene que ser corta (hasta 60 caracteres).');
  if (!(TIPOS_HERIDA as readonly string[]).includes(tipo)) problemas.push('Elegí el tipo de herida.');
  return problemas;
}

export function problemasDeControl(c: DatosControl): string[] {
  const problemas: string[] = [];
  const medidas: [string, number | null][] = [
    ['largo', c.largo],
    ['ancho', c.ancho],
    ['profundidad', c.profundidad],
  ];
  for (const [nombre, valor] of medidas) {
    if (valor !== null && (Number.isNaN(valor) || valor < 0 || valor > 100)) {
      problemas.push(`El ${nombre} tiene que ser un número entre 0 y 100 cm.`);
    }
  }
  const algo =
    medidas.some(([, v]) => v !== null) || c.estadio || c.tejidos.length || c.exudadoCantidad || c.exudadoTipo || c.bordesYPiel.trim() || c.nota.trim();
  if (!algo) problemas.push('Cargá al menos una medida o una observación.');
  if (/\d{6,}/.test(`${c.bordesYPiel} ${c.nota}`.replace(/(\d)[.\s-](?=\d)/g, '$1'))) {
    problemas.push('Hay un número que parece un documento: sacalo.');
  }
  return problemas;
}

/** Controles del más viejo al más nuevo. */
export function evolucion(h: Herida): ControlHerida[] {
  return [...h.controles].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Largo × ancho en cm², o null si falta alguna medida. Es una aproximación, no un área exacta. */
export function superficie(c: Pick<ControlHerida, 'largo' | 'ancho'>): number | null {
  return c.largo !== null && c.ancho !== null ? Math.round(c.largo * c.ancho * 100) / 100 : null;
}

/** Diferencia de largo × ancho con el control anterior, como texto ("−1,5 cm²"). */
export function cambioSuperficie(actual: ControlHerida, anterior: ControlHerida | undefined): string {
  if (!anterior) return '';
  const a = superficie(actual);
  const b = superficie(anterior);
  if (a === null || b === null) return '';
  const d = Math.round((a - b) * 100) / 100;
  if (d === 0) return 'sin cambio';
  return `${d > 0 ? '+' : '−'}${String(Math.abs(d)).replace('.', ',')} cm²`;
}

/** "3 × 2 × 0,5 cm" con las medidas que haya. */
export function textoMedidas(c: Pick<ControlHerida, 'largo' | 'ancho' | 'profundidad'>): string {
  const partes = [c.largo, c.ancho, c.profundidad].filter((v): v is number => v !== null).map((v) => String(v).replace('.', ','));
  return partes.length ? `${partes.join(' × ')} cm` : '';
}
