import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonRouterLink } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkboxOutline, gridOutline, listOutline } from 'ionicons/icons';
import { forkJoin, of, catchError } from 'rxjs';
import { ModuloId } from '../../core/modelos/ficha.model';
import { ChecklistsService } from '../../core/servicios/checklists.service';
import { TablasService } from '../../core/servicios/tablas.service';

interface Herramienta {
  titulo: string;
  descripcion: string;
  ruta: string[];
  icono: string;
}

/**
 * Lista las tablas y listas de control de un módulo, leyendo los JSON.
 * Así, una tabla o checklist nueva aparece en su bloque sin tocar código.
 */
@Component({
  selector: 'app-herramientas-modulo',
  templateUrl: './herramientas-modulo.component.html',
  imports: [RouterLink, IonRouterLink, IonList, IonListHeader, IonItem, IonIcon, IonLabel],
})
export class HerramientasModuloComponent implements OnInit {
  private readonly tablas = inject(TablasService);
  private readonly checklists = inject(ChecklistsService);

  readonly modulo = input.required<ModuloId>();
  protected readonly herramientas = signal<Herramienta[]>([]);

  constructor() {
    addIcons({ gridOutline, checkboxOutline, listOutline });
  }

  ngOnInit(): void {
    forkJoin({
      tablas: this.tablas.obtenerTablas().pipe(catchError(() => of([]))),
      listas: this.checklists.obtenerChecklists().pipe(catchError(() => of([]))),
    }).subscribe(({ tablas, listas }) => {
      const modulo = this.modulo();
      this.herramientas.set([
        ...tablas
          .filter((t) => t.modulo === modulo)
          .map((t) => ({ titulo: t.titulo, descripcion: t.descripcion, ruta: ['/tabla', t.id], icono: 'grid-outline' })),
        ...listas
          .filter((l) => l.modulo === modulo)
          .map((l) => ({ titulo: l.titulo, descripcion: l.descripcion, ruta: ['/checklist', l.id], icono: l.pasoAPaso ? 'list-outline' : 'checkbox-outline' })),
      ]);
    });
  }
}
