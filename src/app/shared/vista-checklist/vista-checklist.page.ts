import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Checklist } from '../../core/modelos/checklist.model';
import { ChecklistsService } from '../../core/servicios/checklists.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { ChecklistComponent } from '../checklist/checklist.component';
import { VencimientosComponent } from '../vencimientos/vencimientos.component';

/** Pantalla de una lista de control. Ruta: /checklist/:id */
@Component({
  selector: 'app-vista-checklist',
  templateUrl: './vista-checklist.page.html',
  styleUrls: ['./vista-checklist.page.scss'],
  imports: [ChecklistComponent, VencimientosComponent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaChecklistPage implements OnInit {
  private readonly checklists = inject(ChecklistsService);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();

  protected readonly checklist = signal<Checklist | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly volverA = computed(() => '/' + (this.checklist()?.modulo ?? 'emergencias'));
  protected readonly formatearFecha = formatearFecha;

  ngOnInit(): void {
    this.checklists.obtenerChecklist(this.id()).subscribe({
      next: (lista) => {
        this.checklist.set(lista);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
