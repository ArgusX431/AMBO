import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonRouterLink,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowForwardCircleOutline, flagOutline, star, starOutline } from 'ionicons/icons';
import { environment } from '../../../environments/environment';
import { Ficha, urlCie11 } from '../../core/modelos/ficha.model';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { FavoritosService } from '../../core/servicios/favoritos.service';
import { armarEnlaceReporte } from '../../core/utilidades/enlace-reporte';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { AvisoComponent } from '../aviso/aviso.component';
import { AVISO_ALTO_RIESGO } from '../../core/modelos/alto-riesgo';

/** Muestra una ficha completa: avisos, contenido y respaldo. Ruta: /ficha/:paquete/:id */
@Component({
  selector: 'app-vista-ficha',
  templateUrl: './vista-ficha.page.html',
  styleUrls: ['./vista-ficha.page.scss'],
  imports: [
    AvisoComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSpinner,
    IonButton,
    IonIcon,
    IonItem,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    RouterLink,
    IonRouterLink,
  ],
})
export class VistaFichaPage implements OnInit {
  protected readonly avisoAltoRiesgo = AVISO_ALTO_RIESGO;
  protected readonly urlCie11 = urlCie11;

  /** Volúmenes de frasco para pasar la solución a la calculadora o al balance (AMBO-64). */
  protected readonly volumenes = ['100', '250', '500', '1000'];
  readonly volumenElegido = signal('500');

  elegirVolumen(evento: Event): void {
    const valor = String((evento as CustomEvent<{ value?: unknown }>).detail?.value ?? '');
    if (this.volumenes.includes(valor)) this.volumenElegido.set(valor);
  }

  private readonly contenido = inject(ContenidoService);
  private readonly favoritos = inject(FavoritosService);

  /** Llegan solos desde la ruta (withComponentInputBinding en main.ts). */
  readonly paquete = input.required<string>();
  readonly id = input.required<string>();

  protected readonly ficha = signal<Ficha | undefined>(undefined);
  protected readonly cargando = signal(true);
  /** Si se entra directo por la URL, el botón "Volver" lleva al bloque de la ficha. */
  protected readonly volverA = computed(() => {
    const ficha = this.ficha();
    return ficha ? `/${ficha.modulo}` : '/';
  });
  /** Enlace al formulario de reporte, con el id y la versión de la ficha ya cargados. */
  protected readonly enlaceReporte = computed(() => {
    const ficha = this.ficha();
    return ficha ? armarEnlaceReporte(environment.reporteErroresUrl, this.paquete(), ficha) : '';
  });
  protected readonly formatearFecha = formatearFecha;
  /** Si la ficha abierta está marcada como favorita. */
  protected readonly esFavorito = computed(() => {
    this.favoritos.claves(); // se recalcula cuando cambian los favoritos
    return this.favoritos.esFavorito(this.paquete(), this.id());
  });

  constructor() {
    addIcons({ flagOutline, star, starOutline });
  }

  ngOnInit(): void {
    this.contenido.obtenerFicha(this.paquete(), this.id()).subscribe({
      next: (ficha) => {
        this.ficha.set(ficha);
        this.cargando.set(false);
      },
      error: () => {
        this.ficha.set(undefined);
        this.cargando.set(false);
      },
    });
  }

  protected alternarFavorito(): void {
    this.favoritos.alternar(this.paquete(), this.id());
  }
}
