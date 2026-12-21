/**
 * Bitácora de prácticas (AMBO-301 a 303): horas por rotación y procedimientos realizados o presenciados.
 * No lleva datos de pacientes. Se guarda en la base cifrada del teléfono.
 */
import { ROTACIONES_ESTUDIO } from './estudio';
import { pareceDocumento } from './paciente';
import { BloquePdf } from '../utilidades/pdf';

export const COLECCION_HORAS = 'bitacora-horas';
export const COLECCION_PROCEDIMIENTOS = 'bitacora-procedimientos';

/** Procedimientos para elegir (los de Procedimientos y otros habituales en las prácticas). */
export const PROCEDIMIENTOS_BITACORA: readonly string[] = [
  'Control de signos vitales',
  'Valoración por sistemas',
  'Higiene de manos',
  'Colocación y retiro del EPP',
  'Canalización venosa periférica',
  'Extracción de sangre venosa',
  'Preparación y administración de medicación',
  'Nebulización',
  'Oxigenoterapia',
  'Aspiración de secreciones',
  'Colocación de sonda nasogástrica',
  'Sondaje vesical',
  'Curación de una herida',
  'Cuidados de un drenaje',
  'Control pretransfusional',
  'Higiene y confort',
  'Cambios de posición',
  'Recepción del recién nacido',
  'Cirugía segura (lista OMS)',
  'Otro',
];

export type ModoProcedimiento = 'realizado' | 'presenciado';

export interface RegistroHoras {
  /** "AAAA-MM-DD". */
  fecha: string;
  rotacion: string;
  horas: number;
  nota: string;
}

export interface RegistroProcedimiento {
  fecha: string;
  rotacion: string;
  procedimiento: string;
  /** Solo si eligió "Otro". */
  otro: string;
  modo: ModoProcedimiento;
  nota: string;
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function problemasDeNota(nota: string): string[] {
  return pareceDocumento(nota) ? ['La nota tiene un número que parece un documento: la bitácora no lleva datos de pacientes.'] : [];
}

export function problemasDeHoras(r: RegistroHoras): string[] {
  const p: string[] = [];
  if (!FECHA.test(r.fecha)) p.push('Elegí la fecha.');
  if (!ROTACIONES_ESTUDIO.includes(r.rotacion)) p.push('Elegí la rotación.');
  if (!Number.isFinite(r.horas) || r.horas <= 0 || r.horas > 24 || Math.round(r.horas * 2) !== r.horas * 2) {
    p.push('Las horas van de 0,5 a 24, de a media hora.');
  }
  return [...p, ...problemasDeNota(r.nota)];
}

export function problemasDeProcedimiento(r: RegistroProcedimiento): string[] {
  const p: string[] = [];
  if (!FECHA.test(r.fecha)) p.push('Elegí la fecha.');
  if (!ROTACIONES_ESTUDIO.includes(r.rotacion)) p.push('Elegí la rotación.');
  if (!PROCEDIMIENTOS_BITACORA.includes(r.procedimiento)) p.push('Elegí el procedimiento de la lista.');
  if (r.procedimiento === 'Otro' && !r.otro.trim()) p.push('Escribí qué procedimiento fue.');
  return [...p, ...problemasDeNota(`${r.otro} ${r.nota}`)];
}

export function nombreProcedimiento(r: Pick<RegistroProcedimiento, 'procedimiento' | 'otro'>): string {
  return r.procedimiento === 'Otro' ? r.otro.trim() || 'Otro' : r.procedimiento;
}

/** Total de horas por rotación, en el orden de las rotaciones (AMBO-301). */
export function totalesPorRotacion(horas: RegistroHoras[]): { rotacion: string; horas: number; dias: number }[] {
  return ROTACIONES_ESTUDIO.map((rotacion) => {
    const delaRotacion = horas.filter((h) => h.rotacion === rotacion);
    return {
      rotacion,
      horas: delaRotacion.reduce((t, h) => t + h.horas, 0),
      dias: new Set(delaRotacion.map((h) => h.fecha)).size,
    };
  }).filter((t) => t.horas > 0);
}

/** Cuántas veces se realizó y se presenció cada procedimiento (AMBO-302). */
export function conteoProcedimientos(lista: RegistroProcedimiento[]): { procedimiento: string; realizados: number; presenciados: number }[] {
  const mapa = new Map<string, { realizados: number; presenciados: number }>();
  for (const r of lista) {
    const nombre = nombreProcedimiento(r);
    const c = mapa.get(nombre) ?? { realizados: 0, presenciados: 0 };
    if (r.modo === 'realizado') c.realizados++;
    else c.presenciados++;
    mapa.set(nombre, c);
  }
  return [...mapa.entries()]
    .map(([procedimiento, c]) => ({ procedimiento, ...c }))
    .sort((a, b) => b.realizados + b.presenciados - (a.realizados + a.presenciados) || a.procedimiento.localeCompare(b.procedimiento, 'es'));
}

/** "7,5 h". */
export function textoHoras(h: number): string {
  return `${String(h).replace('.', ',')} h`;
}

/** Contenido del PDF para la escuela (AMBO-303). Solo totales y procedimientos, sin notas ni datos de pacientes. */
export function bloquesPdfBitacora(horas: RegistroHoras[], procedimientos: RegistroProcedimiento[], estudiante: string): BloquePdf[] {
  const b: BloquePdf[] = [{ texto: 'Bitácora de prácticas', estilo: 'titulo' }];
  if (estudiante.trim()) b.push({ texto: `Estudiante: ${estudiante.trim()}` });
  const fechas = [...horas, ...procedimientos].map((r) => r.fecha).sort();
  if (fechas.length) b.push({ texto: `Período: ${fechaLegible(fechas[0])} al ${fechaLegible(fechas[fechas.length - 1])}` });

  b.push({ texto: 'Horas por rotación', estilo: 'subtitulo' });
  const totales = totalesPorRotacion(horas);
  if (!totales.length) b.push({ texto: 'Sin horas cargadas.' });
  for (const t of totales) b.push({ texto: `${t.rotacion}: ${textoHoras(t.horas)} en ${t.dias} ${t.dias === 1 ? 'día' : 'días'}` });
  if (totales.length) b.push({ texto: `Total: ${textoHoras(totales.reduce((s, t) => s + t.horas, 0))}` });

  b.push({ texto: 'Procedimientos', estilo: 'subtitulo' });
  const conteo = conteoProcedimientos(procedimientos);
  if (!conteo.length) b.push({ texto: 'Sin procedimientos cargados.' });
  for (const c of conteo) b.push({ texto: `${c.procedimiento}: ${c.realizados} realizados, ${c.presenciados} presenciados` });

  b.push({ texto: 'Generado con Ambo. No contiene datos de pacientes.', estilo: 'nota' });
  return b;
}

/** "21/12/2026". */
export function fechaLegible(iso: string): string {
  const [a, m, d] = iso.split('-');
  return d && m && a ? `${d}/${m}/${a}` : iso;
}

/** Fecha de hoy como "AAAA-MM-DD" en la hora local. */
export function hoy(fecha = new Date()): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}
