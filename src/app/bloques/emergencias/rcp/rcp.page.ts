import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonRange,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import {
  COMUNES_RCP,
  ETIQUETA_PACIENTE,
  ETIQUETA_REANIMADORES,
  FUENTE_RCP,
  TECNICA_RCP,
  esPacienteRcp,
  PacienteRcp,
  ReanimadoresRcp,
  pautaRcp,
} from '../../../core/modelos/rcp';
import { BPM_MAX, BPM_MIN } from '../../../core/rcp/metronomo';
import { faseEnLatido, latidosDeVentilacion, tonoEnLatido } from '../../../core/rcp/ciclos';
import { avisosRcp, faltaParaCambio, formatearCronometro } from '../../../core/rcp/avisos';
import {
  SEGUNDOS_ENTRE_VENTILACIONES,
  TEXTO_VIA_AEREA,
  esLatidoDeVentilacion,
  ventilacionesHasta,
} from '../../../core/rcp/via-aerea';
import {
  EVENTOS_MANUALES,
  RegistroRcp,
  TIPOS_EVENTO,
  TipoEvento,
  describirEvento,
  resumenRcp,
} from '../../../core/rcp/registro';
import { DOCUMENT } from '@angular/common';
import { MetronomoSonidoService, TonoLatido } from '../../../core/servicios/metronomo-sonido.service';
import { VibracionService } from '../../../core/servicios/vibracion.service';
import { PantallaEncendidaService } from '../../../core/servicios/pantalla-encendida.service';

/**
 * RCP: escenario (adulto, niño o lactante + reanimadores, en dos toques como máximo), técnica de cada
 * escenario, metrónomo, contador de ciclos y avisos.
 */
@Component({
  selector: 'app-rcp',
  templateUrl: './rcp.page.html',
  styleUrls: ['./rcp.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonButton,
    IonRange,
    AvisoComponent,
  ],
})
export class RcpPage {
  protected readonly paciente = signal<PacienteRcp>('adulto');
  protected readonly reanimadores = signal<ReanimadoresRcp>(1);

  protected readonly pauta = computed(() => pautaRcp(this.paciente(), this.reanimadores()));
  protected readonly escenario = computed(
    () => `${ETIQUETA_PACIENTE[this.paciente()]} · ${ETIQUETA_REANIMADORES[this.reanimadores()]}`,
  );
  protected readonly fuente = FUENTE_RCP;
  /** Técnica del escenario elegido (AMBO-330). */
  protected readonly tecnica = computed(() => TECNICA_RCP[this.paciente()]);
  protected readonly comunes = COMUNES_RCP;

  /** Metrónomo de compresiones (AMBO-85). */
  protected readonly metronomo = inject(MetronomoSonidoService);
  protected readonly bpmMin = BPM_MIN;
  protected readonly bpmMax = BPM_MAX;

  /** Reloj en ms. Se puede reemplazar en los tests. */
  ahora: () => number = () => Date.now();
  private inicioMs = 0;
  private reloj: ReturnType<typeof setInterval> | null = null;
  /** Segundos desde que se inició el metrónomo. */
  readonly transcurrido = signal(0);

  /** Avisos del modo elegido (AMBO-90). */
  protected readonly avisos = computed(() =>
    this.metronomo.funcionando() ? avisosRcp(this.reanimadores(), this.transcurrido()) : [],
  );
  protected readonly cronometro = computed(() => formatearCronometro(this.transcurrido()));
  protected readonly proximoCambio = computed(() => formatearCronometro(faltaParaCambio(this.transcurrido())));

  /** La pantalla no se apaga mientras el metrónomo está andando (AMBO-87). */
  protected readonly pantalla = inject(PantallaEncendidaService);

  /** Sonido y vibración del metrónomo (AMBO-86). La señal en pantalla está siempre. */
  readonly sonido = signal(true);
  readonly vibracion = signal(true);
  private readonly vibrador = inject(VibracionService);
  protected readonly puedeVibrar = this.vibrador.disponible;
  /** Qué se ve en la señal grande: comprimir o ventilar. */
  protected readonly senal = computed(() => {
    const ventilar = this.viaAerea() ? this.ventilarAhora() : this.fase().fase === 'ventilaciones';
    return ventilar ? 'Ventilá' : 'Comprimí';
  });

  constructor() {
    // Una vibración por latido: corta en las compresiones, más larga en el aviso; nada en la pausa para ventilar.
    effect(() => {
      const latido = this.metronomo.latido();
      untracked(() => {
        if (latido < 0 || !this.metronomo.funcionando() || !this.vibracion()) return;
        const tono = this.tonoPara(latido);
        if (tono !== 'silencio') this.vibrador.vibrar(tono === 'aviso' ? 150 : 40);
      });
    });
    inject(DestroyRef).onDestroy(() => {
      void this.pantalla.liberar();
      this.metronomo.detener();
      this.detenerReloj();
    });
  }

  /** Actualiza el tiempo transcurrido. Lo llama el reloj cada medio segundo. */
  actualizarTiempo(): void {
    this.transcurrido.set((this.ahora() - this.inicioMs) / 1000);
  }

  private detenerReloj(): void {
    if (this.reloj !== null) clearInterval(this.reloj);
    this.reloj = null;
  }

  /**
   * Contador de ciclos: adulto 30:2 (AMBO-88); pediátrico 30:2 con 1 reanimador y 15:2 con 2 o más (AMBO-89).
   * Sigue al escenario elegido, aunque se cambie con el metrónomo andando.
   */
  protected readonly compresionesPorCiclo = computed(() => this.pauta().compresiones);
  /** Se fija al iniciar, para que cambiar el ritmo no mueva el ciclo. */
  private latidosVentilacion = latidosDeVentilacion(this.metronomo.bpm());
  /** Latido en el que empezó a contar el ciclo actual (cambia si se cambia el escenario). */
  private readonly inicioCiclo = signal(0);
  protected readonly fase = computed(() =>
    faseEnLatido(this.metronomo.latido() - this.inicioCiclo(), this.compresionesPorCiclo(), this.latidosVentilacion),
  );

  /** Vía aérea avanzada (AMBO-91): compresiones continuas y ventilaciones a intervalo fijo. */
  readonly viaAerea = signal(false);
  protected readonly textoViaAerea = computed(() => TEXTO_VIA_AEREA[this.paciente()]);
  private readonly intervaloVentilacion = computed(() => SEGUNDOS_ENTRE_VENTILACIONES[this.paciente()]);
  /** Latido desde el que se cuentan las ventilaciones (se reinicia al activar el modo). */
  private readonly inicioViaAerea = signal(0);
  protected readonly ventilacionesAvanzadas = computed(() =>
    ventilacionesHasta(this.metronomo.latido() - this.inicioViaAerea(), this.metronomo.bpm(), this.intervaloVentilacion()),
  );
  /** "Ventilá ahora" se muestra en el latido de la ventilación y el siguiente. */
  protected readonly ventilarAhora = computed(() => {
    const latido = this.metronomo.latido() - this.inicioViaAerea();
    const bpm = this.metronomo.bpm();
    const intervalo = this.intervaloVentilacion();
    return esLatidoDeVentilacion(latido, bpm, intervalo) || esLatidoDeVentilacion(latido - 1, bpm, intervalo);
  });

  /** Registro de eventos (AMBO-92). Solo en memoria. */
  private readonly registro = new RegistroRcp();
  private readonly versionRegistro = signal(0);
  protected readonly eventos = computed(() => {
    this.versionRegistro();
    return this.registro.eventos.map((e) => ({ ...e, texto: describirEvento(e) }));
  });
  protected readonly botonesEvento = EVENTOS_MANUALES.map((tipo) => ({ tipo, nombre: TIPOS_EVENTO[tipo] }));

  /** Resumen final (AMBO-93): aparece al detener, si hubo una RCP registrada. */
  protected readonly resumen = computed(() => {
    const eventos = this.eventos();
    return !this.metronomo.funcionando() && eventos.some((e) => e.tipo === 'fin')
      ? resumenRcp(this.escenario(), this.registro.eventos)
      : '';
  });
  protected readonly copiado = signal(false);
  private readonly documento = inject(DOCUMENT);

  /** Copia el resumen como texto. Devuelve true si se pudo. */
  async copiarResumen(): Promise<boolean> {
    const portapapeles = this.documento.defaultView?.navigator?.clipboard;
    try {
      if (!portapapeles) throw new Error('Sin portapapeles');
      await portapapeles.writeText(this.resumen());
      this.copiado.set(true);
      return true;
    } catch {
      this.copiado.set(false);
      return false;
    }
  }

  nuevoRegistro(): void {
    this.registro.limpiar();
    this.copiado.set(false);
    this.versionRegistro.update((v) => v + 1);
  }

  anotar(tipo: TipoEvento): void {
    if (this.registro.anotar(tipo, this.ahora())) this.versionRegistro.update((v) => v + 1);
  }

  deshacerEvento(): void {
    this.registro.deshacer();
    this.versionRegistro.update((v) => v + 1);
  }

  protected cantidad(tipo: TipoEvento): number {
    this.versionRegistro();
    return this.registro.cantidad(tipo);
  }

  alternarSonido(): void {
    this.sonido.set(!this.sonido());
    this.metronomo.silencio.set(!this.sonido());
  }

  alternarVibracion(): void {
    this.vibracion.set(!this.vibracion());
  }

  alternarViaAerea(): void {
    this.viaAerea.set(!this.viaAerea());
    if (this.viaAerea() && this.metronomo.funcionando()) this.anotar('via-aerea');
    const siguiente = this.metronomo.latido() + 1;
    this.inicioViaAerea.set(siguiente);
    this.inicioCiclo.set(siguiente);
  }

  protected tonoPara(indice: number): TonoLatido {
    if (this.viaAerea()) {
      return esLatidoDeVentilacion(indice - this.inicioViaAerea(), this.metronomo.bpm(), this.intervaloVentilacion())
        ? 'aviso'
        : 'normal';
    }
    return tonoEnLatido(indice - this.inicioCiclo(), this.compresionesPorCiclo(), this.latidosVentilacion);
  }

  alternarMetronomo(): void {
    if (this.metronomo.funcionando()) {
      this.metronomo.detener();
      void this.pantalla.liberar();
      this.detenerReloj();
      this.anotar('fin');
      return;
    }
    this.inicioMs = this.ahora();
    this.registro.iniciar(this.inicioMs);
    this.versionRegistro.update((v) => v + 1);
    this.transcurrido.set(0);
    this.detenerReloj();
    this.reloj = setInterval(() => this.actualizarTiempo(), 500);
    this.latidosVentilacion = latidosDeVentilacion(this.metronomo.bpm());
    this.inicioCiclo.set(0);
    this.inicioViaAerea.set(0);
    this.metronomo.silencio.set(!this.sonido());
    this.metronomo.iniciar((indice) => this.tonoPara(indice));
    void this.pantalla.mantener();
  }

  cambiarRitmo(evento: Event): void {
    const valor = Number((evento as CustomEvent<{ value?: unknown }>).detail?.value);
    if (Number.isFinite(valor)) this.metronomo.cambiarBpm(valor);
  }

  elegirPaciente(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value;
    if (esPacienteRcp(valor)) this.cambiarEscenario(() => this.paciente.set(valor));
  }

  elegirReanimadores(evento: Event): void {
    const valor = Number((evento as CustomEvent).detail?.value);
    if (valor === 1 || valor === 2) this.cambiarEscenario(() => this.reanimadores.set(valor));
  }

  /** Si cambia la relación con el metrónomo andando, el ciclo vuelve a empezar desde la compresión 1. */
  private cambiarEscenario(cambio: () => void): void {
    const antes = this.compresionesPorCiclo();
    cambio();
    if (this.metronomo.funcionando() && this.compresionesPorCiclo() !== antes) {
      this.inicioCiclo.set(this.metronomo.latido() + 1);
    }
  }
}
