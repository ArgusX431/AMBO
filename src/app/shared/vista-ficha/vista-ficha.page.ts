import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoFicha, Ficha } from '../../core/modelos/ficha.model';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';

const ETIQUETAS_AVISO: Record<AvisoFicha['nivel'], string> = {
  critico: 'Crítico',
  precaucion: 'Precaución',
  info: 'Información',
};

/** Muestra una ficha completa: avisos, contenido y respaldo. Ruta: /ficha/:paquete/:id */
@Component({
  selector: 'app-vista-ficha',
  templateUrl: './vista-ficha.page.html',
  styleUrls: ['./vista-ficha.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaFichaPage implements OnInit {
  private readonly contenido = inject(ContenidoService);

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
  protected readonly formatearFecha = formatearFecha;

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

  protected etiqueta(aviso: AvisoFicha): string {
    return ETIQUETAS_AVISO[aviso.nivel];
  }
}
