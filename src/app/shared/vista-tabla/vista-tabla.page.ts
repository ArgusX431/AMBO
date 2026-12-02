import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { Tabla } from '../../core/modelos/tabla.model';
import { TablasService } from '../../core/servicios/tablas.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { AvisoComponent } from '../aviso/aviso.component';
import { TablaComponent } from '../tabla/tabla.component';

/** Pantalla de una tabla de consulta. Ruta: /tabla/:id */
@Component({
  selector: 'app-vista-tabla',
  templateUrl: './vista-tabla.page.html',
  styleUrls: ['../vista-escala/vista-escala.page.scss'],
  imports: [TablaComponent, AvisoComponent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaTablaPage implements OnInit {
  private readonly tablas = inject(TablasService);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();

  protected readonly tabla = signal<Tabla | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly volverA = computed(() => '/' + (this.tabla()?.modulo ?? 'medicacion'));
  protected readonly formatearFecha = formatearFecha;

  ngOnInit(): void {
    this.tablas.obtenerTabla(this.id()).subscribe({
      next: (tabla) => {
        this.tabla.set(tabla);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
