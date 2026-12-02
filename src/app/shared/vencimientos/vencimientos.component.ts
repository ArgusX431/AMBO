import { Component, computed, inject, input, signal } from '@angular/core';
import { IonButton, IonIcon, IonInput, IonItem, IonLabel, IonList, IonListHeader } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { diasHasta, estadoVencimiento, ordenarVencimientos } from '../../core/calculos/vencimientos';
import { VencimientosService } from '../../core/servicios/vencimientos.service';
import { valorDe } from '../../core/utilidades/campos';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';

/** Vencimientos de una lista de control, con lo vencido y lo que vence en 30 días resaltado (AMBO-97). */
@Component({
  selector: 'app-vencimientos',
  templateUrl: './vencimientos.component.html',
  styleUrls: ['./vencimientos.component.scss'],
  imports: [IonList, IonListHeader, IonItem, IonLabel, IonInput, IonButton, IonIcon],
})
export class VencimientosComponent {
  private readonly servicio = inject(VencimientosService);

  readonly lista = input.required<string>();
  /** Fecha de hoy. Se puede reemplazar en los tests. */
  hoy: () => Date = () => new Date();

  readonly nombre = signal('');
  readonly fecha = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly valorDe = valorDe;

  protected readonly items = computed(() => {
    const hoy = this.hoy();
    return ordenarVencimientos(this.servicio.porLista()[this.lista()] ?? []).map((v) => ({
      ...v,
      estado: estadoVencimiento(v.fecha, hoy) ?? 'vigente',
      dias: diasHasta(v.fecha, hoy) ?? 0,
      fechaTexto: formatearFecha(v.fecha),
    }));
  });
  protected readonly alertas = computed(() => this.items().filter((v) => v.estado !== 'vigente').length);

  constructor() {
    addIcons({ trashOutline });
  }

  agregar(): void {
    const error = this.servicio.agregar(this.lista(), this.nombre(), this.fecha());
    this.error.set(error);
    if (!error) {
      this.nombre.set('');
      this.fecha.set('');
    }
  }

  borrar(id: number): void {
    this.servicio.borrar(this.lista(), id);
  }

  protected detalle(estado: string, dias: number): string {
    if (estado === 'vencido') return dias === -1 ? 'Venció ayer' : `Venció hace ${-dias} días`;
    if (dias === 0) return 'Vence hoy';
    return dias === 1 ? 'Vence mañana' : `Vence en ${dias} días`;
  }
}
