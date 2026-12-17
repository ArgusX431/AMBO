import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonRouterLink, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { listOutline } from 'ionicons/icons';
import { catchError, of } from 'rxjs';
import { Checklist } from '../../core/modelos/checklist.model';
import { ChecklistsService } from '../../core/servicios/checklists.service';
import { EstadoPractica, iniciarPractica, pedidoActual, responder, terminada } from '../../core/utilidades/practica-bandeja';
import { Bandeja } from '../../core/modelos/bandeja.model';
import { BandejasService } from '../../core/servicios/bandejas.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { IlustracionNebulizacionComponent } from '../bandejas/ilustraciones/nebulizacion.component';
import { IlustracionSondajeVesicalComponent } from '../bandejas/ilustraciones/sondaje-vesical.component';
import { IlustracionSngComponent } from '../bandejas/ilustraciones/sng.component';
import { IlustracionCuracionesComponent } from '../bandejas/ilustraciones/curaciones.component';
import { IlustracionExtraccionComponent } from '../bandejas/ilustraciones/extraccion.component';
import { IlustracionCanalizacionComponent } from '../bandejas/ilustraciones/canalizacion.component';

/** Bandejas que ya tienen su dibujo (estilo lámina). */
export const BANDEJAS_DIBUJADAS: readonly string[] = ['nebulizacion', 'sondaje-vesical', 'sng', 'curaciones', 'extraccion', 'canalizacion'];

/**
 * Pantalla de una bandeja (AMBO-331, AMBO-77, AMBO-79, AMBO-80). Ruta: /bandeja/:id
 * El dibujo, la lista de elementos y la ficha del elemento elegido.
 */
@Component({
  selector: 'app-vista-bandeja',
  templateUrl: './vista-bandeja.page.html',
  styleUrls: ['../vista-escala/vista-escala.page.scss', './vista-bandeja.page.scss'],
  imports: [IlustracionNebulizacionComponent, IlustracionSondajeVesicalComponent, IlustracionSngComponent, IlustracionCuracionesComponent, IlustracionExtraccionComponent, IlustracionCanalizacionComponent, RouterLink, IonRouterLink, IonItem, IonIcon, IonLabel, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaBandejaPage implements OnInit {
  private readonly bandejas = inject(BandejasService);
  private readonly checklists = inject(ChecklistsService);
  /** Procedimientos paso a paso que usan esta bandeja (AMBO-150). */
  protected readonly procedimientos = signal<Checklist[]>([]);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();
  /** Elemento que se abre al entrar (?ver=), por ejemplo desde Tipos de apósito (AMBO-164). */
  readonly ver = input<string | undefined>(undefined);

  protected readonly bandeja = signal<Bandeja | undefined>(undefined);
  protected readonly cargando = signal(true);
  readonly elegido = signal<string | null>(null);
  protected readonly elemento = computed(() => this.bandeja()?.elementos.find((e) => e.id === this.elegido()) ?? null);
  protected readonly nombres = computed(() =>
    Object.fromEntries((this.bandeja()?.elementos ?? []).map((e) => [e.id, e.nombre])),
  );
  protected readonly formatearFecha = formatearFecha;
  /** Números de referencia (estilo lámina): el número es el orden del elemento en el JSON. */
  readonly mostrarNumeros = signal(true);
  protected readonly numeros = computed(() =>
    Object.fromEntries((this.bandeja()?.elementos ?? []).map((e, i) => [e.id, i + 1])),
  );

  protected tieneDibujo(id: string): boolean {
    return BANDEJAS_DIBUJADAS.includes(id);
  }

  alternarNumeros(): void {
    this.mostrarNumeros.set(!this.mostrarNumeros());
  }

  constructor() {
    addIcons({ listOutline });
  }

  ngOnInit(): void {
    this.checklists
      .obtenerChecklists()
      .pipe(catchError(() => of([] as Checklist[])))
      .subscribe((listas) => this.procedimientos.set(listas.filter((l) => l.bandeja === this.id())));
    this.bandejas.obtenerBandeja(this.id()).subscribe({
      next: (b) => {
        this.bandeja.set(b);
        const ver = this.ver();
        if (ver && b?.elementos.some((e) => e.id === ver)) this.elegido.set(ver);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  /** Modo práctica (AMBO-83): null si no se está practicando. */
  readonly practica = signal<EstadoPractica | null>(null);
  /** Fuente de azar para mezclar; se puede cambiar en los tests. */
  azar: () => number = Math.random;
  protected readonly pedido = computed(() => {
    const p = this.practica();
    return p ? pedidoActual(p) : null;
  });
  protected readonly terminoPractica = computed(() => {
    const p = this.practica();
    return p ? terminada(p) : false;
  });
  /** Qué se resalta en el dibujo: en práctica, el correcto de la última respuesta. */
  protected readonly resaltadoDibujo = computed(() => {
    const p = this.practica();
    return p ? (p.ultima?.pedido ?? null) : this.elegido();
  });

  practicar(): void {
    this.elegido.set(null);
    this.practica.set(iniciarPractica((this.bandeja()?.elementos ?? []).map((e) => e.id), this.azar));
  }

  salirPractica(): void {
    this.practica.set(null);
  }

  tocarDibujo(id: string): void {
    const p = this.practica();
    if (p) {
      if (!terminada(p)) this.practica.set(responder(p, id));
    } else {
      this.elegir(id);
    }
  }

  elegir(id: string): void {
    this.elegido.set(this.elegido() === id ? null : id);
  }
}
