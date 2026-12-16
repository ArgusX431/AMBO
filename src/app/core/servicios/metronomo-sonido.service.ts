import { Injectable, NgZone, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BPM_POR_DEFECTO, Metronomo, limitarBpm } from '../rcp/metronomo';

/** Qué hacer en cada latido: sonar normal, sonar distinto (aviso) o quedarse en silencio. */
export type TonoLatido = 'normal' | 'aviso' | 'silencio';

const ADELANTO = 0.1; // segundos que se programan por adelantado
const CADA = 25; // ms entre revisiones del programador

/**
 * Metrónomo con sonido. Programa los clics con el reloj del audio (Web Audio), que es mucho más
 * preciso que setInterval, y avisa a la pantalla en cada latido.
 * Si el navegador no tiene audio o se apaga el sonido, sigue funcionando: señal en pantalla y vibración.
 */
@Injectable({ providedIn: 'root' })
export class MetronomoSonidoService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  private readonly zona = inject(NgZone);

  readonly funcionando = signal(false);
  readonly bpm = signal(BPM_POR_DEFECTO);
  /** Número del último latido que sonó (empieza en 0). */
  readonly latido = signal(-1);
  /** Con sonido apagado sigue marcando los latidos (para la señal en pantalla y la vibración). AMBO-86. */
  readonly silencio = signal(false);

  private contexto: AudioContext | null = null;
  private metronomo = new Metronomo();
  private programador: ReturnType<typeof setInterval> | null = null;
  private pendientes: ReturnType<typeof setTimeout>[] = [];
  private tonoPara: (indice: number) => TonoLatido = () => 'normal';
  private limitar: (bpm: number) => number = limitarBpm;

  /** Cambia el rango permitido (por defecto, 100 a 120 de RCP). */
  usarLimites(limitar: (bpm: number) => number): void {
    this.limitar = limitar;
    this.bpm.set(limitar(this.bpm()));
  }

  get conSonido(): boolean {
    return this.contexto !== null;
  }

  /** Hay que llamarlo desde un toque del usuario (los navegadores no dejan sonar sin eso). */
  iniciar(tonoPara?: (indice: number) => TonoLatido): void {
    this.detener();
    if (tonoPara) this.tonoPara = tonoPara;
    this.contexto = this.crearContexto();
    void this.contexto?.resume?.();
    this.metronomo = new Metronomo(this.bpm(), this.limitar);
    this.metronomo.iniciar(this.ahora() + 0.05);
    this.latido.set(-1);
    this.funcionando.set(true);
    this.zona.runOutsideAngular(() => {
      this.programador = setInterval(() => this.programar(), CADA);
    });
    this.programar();
  }

  detener(): void {
    if (this.programador !== null) clearInterval(this.programador);
    this.programador = null;
    this.pendientes.forEach((t) => clearTimeout(t));
    this.pendientes = [];
    void this.contexto?.close?.();
    this.contexto = null;
    this.funcionando.set(false);
  }

  cambiarBpm(bpm: number): void {
    const limitado = this.limitar(bpm);
    this.bpm.set(limitado);
    if (this.funcionando()) this.metronomo.cambiarBpm(limitado);
  }

  private programar(): void {
    const ahora = this.ahora();
    for (const { indice, tiempo } of this.metronomo.programarHasta(ahora + ADELANTO)) {
      const tono = this.tonoPara(indice);
      if (tono !== 'silencio' && !this.silencio()) this.sonar(tiempo, tono);
      const espera = Math.max(0, (tiempo - ahora) * 1000);
      const pendiente = setTimeout(() => {
        this.pendientes = this.pendientes.filter((p) => p !== pendiente);
        this.zona.run(() => this.latido.set(indice));
      }, espera);
      this.pendientes.push(pendiente);
    }
  }

  private sonar(tiempo: number, tono: TonoLatido): void {
    const ctx = this.contexto;
    if (!ctx) return;
    const oscilador = ctx.createOscillator();
    const volumen = ctx.createGain();
    oscilador.frequency.value = tono === 'aviso' ? 660 : 1000;
    volumen.gain.setValueAtTime(0.6, tiempo);
    volumen.gain.exponentialRampToValueAtTime(0.001, tiempo + 0.05);
    oscilador.connect(volumen).connect(ctx.destination);
    oscilador.start(tiempo);
    oscilador.stop(tiempo + 0.06);
  }

  private ahora(): number {
    return this.contexto ? this.contexto.currentTime : Date.now() / 1000;
  }

  private crearContexto(): AudioContext | null {
    const Clase =
      (this.ventana as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext } | null)
        ?.AudioContext ??
      (this.ventana as unknown as { webkitAudioContext?: typeof AudioContext } | null)?.webkitAudioContext;
    try {
      return Clase ? new Clase() : null;
    } catch {
      return null;
    }
  }
}
