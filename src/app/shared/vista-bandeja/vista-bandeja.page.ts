import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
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
  imports: [IlustracionNebulizacionComponent, IlustracionSondajeVesicalComponent, IlustracionSngComponent, IlustracionCuracionesComponent, IlustracionExtraccionComponent, IlustracionCanalizacionComponent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaBandejaPage implements OnInit {
  private readonly bandejas = inject(BandejasService);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();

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

  ngOnInit(): void {
    this.bandejas.obtenerBandeja(this.id()).subscribe({
      next: (b) => {
        this.bandeja.set(b);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  elegir(id: string): void {
    this.elegido.set(this.elegido() === id ? null : id);
  }
}
