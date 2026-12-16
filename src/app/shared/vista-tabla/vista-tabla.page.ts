import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { Tabla } from '../../core/modelos/tabla.model';
import { TablasService } from '../../core/servicios/tablas.service';
import { ColoresTablasService } from '../../core/servicios/colores-tablas.service';
import { ColorNombrado } from '../../core/modelos/paleta';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { AvisoComponent } from '../aviso/aviso.component';
import { TablaComponent } from '../tabla/tabla.component';

/** Pantalla de una tabla de consulta. Ruta: /tabla/:id */
@Component({
  selector: 'app-vista-tabla',
  templateUrl: './vista-tabla.page.html',
  styleUrls: ['./vista-tabla.page.scss'],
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

  /** Colores personalizados por el usuario (AMBO-332). */
  private readonly coloresTablas = inject(ColoresTablasService);
  readonly editando = signal(false);
  protected readonly colores = computed(() => {
    this.coloresTablas.colores();
    return this.coloresTablas.de(this.id());
  });
  protected readonly personalizada = computed(() => Object.keys(this.colores()).length > 0);

  alternarEdicion(): void {
    this.editando.set(!this.editando());
  }

  cambiarColor(evento: { fila: string; color: ColorNombrado }): void {
    this.coloresTablas.cambiar(this.id(), evento.fila, evento.color);
  }

  restablecer(fila?: string): void {
    this.coloresTablas.restablecer(this.id(), fila);
  }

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
