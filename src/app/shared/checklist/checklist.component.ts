import { Component, computed, inject, input } from '@angular/core';
import { IonButton, IonCheckbox, IonItem, IonLabel, IonList, IonListHeader, IonNote } from '@ionic/angular';
import { Checklist } from '../../core/modelos/checklist.model';
import { ProgresoChecklistService } from '../../core/servicios/progreso-checklist.service';

/**
 * Lista de control genérica: se tilda cada ítem y el avance queda guardado.
 * Uso: <app-checklist [checklist]="lista"></app-checklist>
 */
@Component({
  selector: 'app-checklist',
  templateUrl: './checklist.component.html',
  styleUrls: ['./checklist.component.scss'],
  imports: [IonList, IonListHeader, IonItem, IonCheckbox, IonLabel, IonNote, IonButton],
})
export class ChecklistComponent {
  private readonly progreso = inject(ProgresoChecklistService);

  readonly checklist = input.required<Checklist>();

  private readonly idsValidos = computed(
    () => new Set(this.checklist().secciones.flatMap((s) => s.items.map((i) => i.id))),
  );
  /** Ítems tildados que todavía existen en la lista (por si el JSON cambió). */
  protected readonly marcados = computed(() => {
    const validos = this.idsValidos();
    return new Set(this.progreso.progreso()[this.checklist().id]?.filter((i) => validos.has(i)) ?? []);
  });
  protected readonly total = computed(() => this.idsValidos().size);
  /** Número de paso de cada ítem, contando de corrido entre secciones (solo en procedimientos paso a paso). */
  protected readonly numeros = computed(() => {
    const numeros = new Map<string, number>();
    if (!this.checklist().pasoAPaso) return numeros;
    let n = 0;
    for (const s of this.checklist().secciones) for (const i of s.items) numeros.set(i.id, ++n);
    return numeros;
  });
  protected readonly completa = computed(() => this.total() > 0 && this.marcados().size === this.total());

  /** Cuántos ítems de una sección están tildados (para las listas por fases). */
  marcadosDe(seccion: { items: { id: string }[] }): number {
    const m = this.marcados();
    return seccion.items.filter((i) => m.has(i.id)).length;
  }

  reiniciarFase(seccion: { items: { id: string }[] }): void {
    this.progreso.desmarcar(
      this.checklist().id,
      seccion.items.map((i) => i.id),
    );
  }

  alternar(item: string): void {
    this.progreso.alternar(this.checklist().id, item);
  }

  reiniciar(): void {
    this.progreso.reiniciar(this.checklist().id);
  }
}
