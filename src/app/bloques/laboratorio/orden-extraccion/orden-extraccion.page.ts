import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonRouterLink,
  IonSpinner,
  IonTitle,
  IonToolbar,
  IonButton,
  IonTextarea,
  IonText,
} from '@ionic/angular';
import { Tabla } from '../../../core/modelos/tabla.model';
import { ColoresTablasService } from '../../../core/servicios/colores-tablas.service';
import { EstudiosTubosService } from '../../../core/servicios/estudios-tubos.service';
import { TablasService } from '../../../core/servicios/tablas.service';
import { armarOrdenExtraccion } from '../../../core/utilidades/orden-extraccion';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';

export const TABLA_TUBOS = 'tubos-laboratorio';

/**
 * Orden de extracción en forma visual (AMBO-171).
 * Se arma con la tabla de tubos, así respeta los colores que el usuario cambió para su hospital.
 */
@Component({
  selector: 'app-orden-extraccion',
  templateUrl: './orden-extraccion.page.html',
  styleUrls: ['./orden-extraccion.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSpinner,
    IonItem,
    IonButton,
    IonTextarea,
    IonText,
    IonLabel,
    AvisoComponent,
  ],
})
export class OrdenExtraccionPage implements OnInit {
  private readonly tablas = inject(TablasService);
  private readonly colores = inject(ColoresTablasService);
  protected readonly estudios = inject(EstudiosTubosService);
  /** Fila que se está editando (AMBO-170). */
  protected readonly editando = signal<string | null>(null);
  protected readonly borrador = signal('');
  protected readonly errores = signal<string[]>([]);

  protected readonly tabla = signal<Tabla | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly idTabla = TABLA_TUBOS;

  protected readonly pasos = computed(() => armarOrdenExtraccion(this.tabla()?.filas ?? []));

  ngOnInit(): void {
    this.tablas.obtenerTablas().subscribe({
      next: (todas) => {
        this.tabla.set(todas.find((t) => t.id === TABLA_TUBOS));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  /** Color de la tapa: el que eligió el usuario para su hospital o, si no cambió nada, el de la tabla. */
  protected colorDe(idFila: string | undefined, original?: { nombre: string; hex: string }): { nombre: string; hex: string } {
    const propio = idFila ? this.colores.de(TABLA_TUBOS)[idFila] : undefined;
    return propio ?? original ?? { nombre: 'sin color', hex: '#BDBDBD' };
  }

  /** Estudios del tubo: los que anotó el usuario para su hospital o, si no, los de la tabla. */
  protected estudiosDe(idFila: string | undefined, original: string | undefined): string {
    return (idFila ? this.estudios.de(idFila) : undefined) ?? original ?? '';
  }

  protected propio(idFila: string | undefined): boolean {
    return !!idFila && this.estudios.de(idFila) !== undefined;
  }

  protected editar(idFila: string | undefined, actual: string): void {
    if (!idFila) return;
    this.editando.set(idFila);
    this.borrador.set(actual);
    this.errores.set([]);
  }

  protected guardarEstudios(idFila: string | undefined): void {
    if (!idFila) return;
    const problemas = this.estudios.cambiar(idFila, this.borrador());
    this.errores.set(problemas);
    if (!problemas.length) this.editando.set(null);
  }

  protected volverAlOriginal(idFila: string | undefined): void {
    if (idFila) this.estudios.restablecer(idFila);
    this.editando.set(null);
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }
}
