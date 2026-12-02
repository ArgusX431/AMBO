import { formatearCronometro } from './avisos';

/** Eventos que se pueden anotar durante la RCP. Sin datos del paciente ni dosis. */
export const TIPOS_EVENTO = {
  inicio: 'Inicio de RCP',
  ritmo: 'Control de ritmo',
  descarga: 'Descarga',
  acceso: 'Acceso vascular',
  medicacion: 'Medicación',
  'via-aerea': 'Vía aérea avanzada colocada',
  fin: 'Fin de RCP',
} as const;
export type TipoEvento = keyof typeof TIPOS_EVENTO;

/** Botones que se muestran (inicio y fin se anotan solos). */
export const EVENTOS_MANUALES: readonly TipoEvento[] = ['ritmo', 'descarga', 'acceso', 'medicacion', 'via-aerea'];

export interface EventoRcp {
  tipo: TipoEvento;
  /** Hora del reloj, en ms. */
  hora: number;
  /** Segundos desde el inicio. */
  transcurrido: number;
}

/** "10:05:03", con la hora local del teléfono. */
export function formatearHora(ms: number): string {
  const fecha = new Date(ms);
  return [fecha.getHours(), fecha.getMinutes(), fecha.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
}

/** Registro de eventos de una RCP. Vive solo en memoria. */
export class RegistroRcp {
  private inicio: number | null = null;
  private lista: EventoRcp[] = [];

  get eventos(): readonly EventoRcp[] {
    return this.lista;
  }

  get iniciado(): boolean {
    return this.inicio !== null;
  }

  iniciar(ahora: number): void {
    this.inicio = ahora;
    this.lista = [{ tipo: 'inicio', hora: ahora, transcurrido: 0 }];
  }

  anotar(tipo: TipoEvento, ahora: number): EventoRcp | null {
    if (this.inicio === null) return null;
    const evento = { tipo, hora: ahora, transcurrido: Math.max(0, (ahora - this.inicio) / 1000) };
    this.lista = [...this.lista, evento];
    return evento;
  }

  /** Borra el último evento anotado a mano (nunca el de inicio). */
  deshacer(): void {
    if (this.lista.length > 1) this.lista = this.lista.slice(0, -1);
  }

  cantidad(tipo: TipoEvento): number {
    return this.lista.filter((e) => e.tipo === tipo).length;
  }

  limpiar(): void {
    this.inicio = null;
    this.lista = [];
  }
}

/** "10:07:03 (02:00) Control de ritmo". */
export function describirEvento(evento: EventoRcp): string {
  return `${formatearHora(evento.hora)} (${formatearCronometro(evento.transcurrido)}) ${TIPOS_EVENTO[evento.tipo]}`;
}

/** Resumen en texto para pasar al registro oficial. Sin datos del paciente. */
export function resumenRcp(escenario: string, eventos: readonly EventoRcp[]): string {
  if (eventos.length === 0) return '';
  const inicio = eventos[0];
  const fin = [...eventos].reverse().find((e) => e.tipo === 'fin');
  const lineas = ['RCP: resumen de eventos', `Escenario: ${escenario}`, `Inicio: ${formatearHora(inicio.hora)}`];
  if (fin) lineas.push(`Fin: ${formatearHora(fin.hora)} (duración ${formatearCronometro(fin.transcurrido)})`);
  const contar = (tipo: TipoEvento) => eventos.filter((e) => e.tipo === tipo).length;
  lineas.push(
    `Controles de ritmo: ${contar('ritmo')} · Descargas: ${contar('descarga')} · Medicación: ${contar('medicacion')}`,
    '',
    ...eventos.map(describirEvento),
    '',
    'Generado con Ambo. Verificá los horarios antes de pasarlos al registro oficial.',
  );
  return lineas.join('\n');
}
