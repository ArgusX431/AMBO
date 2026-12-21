/**
 * Contenido del PDF de un PAE (AMBO-280 y 281) y copia anónima para estudiar (AMBO-283).
 * El modo anónimo reemplaza el identificador por "Paciente A" y quita sector y cama.
 */
import { BloquePdf } from '../utilidades/pdf';
import { enunciado } from './lenguaje-enfermero.model';
import { Pae, textoNivel, textoSistema } from './pae';
import { resumenEdadSexo } from './paciente';

export const AVISO_CONFIDENCIAL =
  'Documento confidencial: contiene datos de un paciente. Compartilo solo con el equipo de salud y por canales del hospital.';

const dosDigitos = (n: number) => String(n).padStart(2, '0');

function fecha(iso: string, anonimo: boolean): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  const hora = `${dosDigitos(d.getHours())}:${dosDigitos(d.getMinutes())}`;
  return anonimo ? hora : `${dosDigitos(d.getDate())}/${dosDigitos(d.getMonth() + 1)} ${hora}`;
}

export function bloquesPdfPae(p: Pae, anonimo: boolean): BloquePdf[] {
  const v = p.valoracion;
  const b: BloquePdf[] = [{ texto: 'Proceso de atención de enfermería', estilo: 'titulo' }];
  if (!anonimo) b.push({ texto: AVISO_CONFIDENCIAL, estilo: 'nota' });

  b.push({ texto: 'Valoración', estilo: 'subtitulo' });
  const quien = anonimo ? 'Paciente A' : v.identificador || 'Paciente sin identificador';
  b.push({ texto: `${quien} · ${resumenEdadSexo(v)}` });
  if (!anonimo && (v.sector || v.cama)) b.push({ texto: `${v.sector} · cama ${v.cama}` });
  if (v.antecedentes) b.push({ texto: `Antecedentes: ${v.antecedentes}` });
  b.push({ texto: `Alergias: ${v.alergias || 'sin dato'}` });
  if (v.estudios) b.push({ texto: `Estudios: ${v.estudios}` });
  for (const e of v.escalas) {
    b.push({ texto: `${e.titulo}: ${e.puntaje} de ${e.maximo}${e.interpretacion ? ` (${e.interpretacion})` : ''}` });
  }
  if (v.datos) b.push({ texto: v.datos });

  b.push({ texto: 'Diagnóstico y planificación', estilo: 'subtitulo' });
  if (!p.items.length) b.push({ texto: 'Sin diagnósticos.' });
  p.items.forEach((i, n) => {
    b.push({ texto: `${n + 1}. ${enunciado(i.diagnostico)}` });
    b.push({ texto: textoSistema(i), estilo: 'nota' });
    if (i.resultado) {
      b.push({ texto: `Resultado: ${i.resultado.titulo}` });
      if (i.resultado.indicadores.length) b.push({ texto: `Indicadores: ${i.resultado.indicadores.join('; ')}` });
      b.push({
        texto: `Puntaje inicial: ${textoNivel(i.resultado, i.puntajeInicial)} · Meta: ${textoNivel(i.resultado, i.puntajeMeta)}`,
      });
    }
    for (const x of i.intervenciones) {
      b.push({ texto: `Intervención: ${x.titulo}${x.categoria ? ` (${x.categoria})` : ''}` });
      for (const a of x.actividades) b.push({ texto: `   - ${a}` });
    }
  });

  b.push({ texto: 'Ejecución', estilo: 'subtitulo' });
  const ejecucion = [...p.ejecucion].sort((a, c) => a.fecha.localeCompare(c.fecha));
  if (!ejecucion.length) b.push({ texto: 'Sin registros.' });
  for (const e of ejecucion) b.push({ texto: `${fecha(e.fecha, anonimo)} ${e.texto}`.trim() });

  b.push({ texto: 'Evaluación', estilo: 'subtitulo' });
  for (const i of p.items) {
    const partes = [enunciado(i.diagnostico)];
    if (i.resultado) partes.push(`Evaluación: ${textoNivel(i.resultado, i.puntajeEvaluacion)} (meta ${textoNivel(i.resultado, i.puntajeMeta)})`);
    if (i.evaluacion) partes.push(i.evaluacion);
    b.push({ texto: partes.join('. ') });
  }

  b.push({ texto: anonimo ? 'Versión anónima generada con Ambo.' : 'Generado con Ambo.', estilo: 'nota' });
  return b;
}

/** Nombre del archivo: el anónimo no lleva el identificador. */
export function nombreArchivoPae(p: Pae, anonimo: boolean): string {
  const base = anonimo ? 'pae-anonimo' : `pae-${(p.valoracion.identificador || 'paciente').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}`;
  return `${base}.pdf`;
}

/**
 * Copia anónima del PAE para repasar (AMBO-283): sin identificador, sector, cama ni ficha, y sin fechas
 * (las horas quedan relativas al primer registro).
 */
export function paeAnonimo(p: Pae): Pae {
  const fechas = p.ejecucion.map((e) => Date.parse(e.fecha)).filter((n) => !Number.isNaN(n));
  const inicio = fechas.length ? Math.min(...fechas) : 0;
  const relativo = (iso: string) => {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return '';
    const min = Math.round((t - inicio) / 60000);
    return `+${Math.floor(min / 60)} h ${min % 60} min`;
  };
  return {
    fichaId: null,
    caso: true,
    valoracion: {
      ...p.valoracion,
      identificador: '',
      sector: '',
      cama: '',
      escalas: p.valoracion.escalas.map((e) => ({ ...e, fecha: '' })),
    },
    items: p.items.map((i) => ({ ...i })),
    ejecucion: [...p.ejecucion]
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((e) => ({ ...e, fecha: '', texto: `${relativo(e.fecha)} · ${e.texto}` })),
  };
}
