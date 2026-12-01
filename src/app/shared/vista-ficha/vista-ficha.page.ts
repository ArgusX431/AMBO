import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { flagOutline, star, starOutline } from 'ionicons/icons';
import { environment } from '../../../environments/environment';
import { Ficha } from '../../core/modelos/ficha.model';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { FavoritosService } from '../../core/servicios/favoritos.service';
import { armarEnlaceReporte } from '../../core/utilidades/enlace-reporte';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { AvisoComponent } from '../aviso/aviso.component';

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
  ],
})
export class VistaFichaPage implements OnInit {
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
