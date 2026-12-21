import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { BibliotecaService } from '../../../core/servicios/biblioteca.service';
import { TIPOS_BIBLIOTECA, TipoBiblioteca } from '../../../core/modelos/biblioteca';
import { enunciado } from '../../../core/modelos/lenguaje-enfermero.model';

/** Biblioteca personal: diagnósticos, resultados e intervenciones propios (AMBO-266 a 269). */
@Component({
  selector: 'app-biblioteca',
  templateUrl: './biblioteca.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItem,
    IonNote,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class BibliotecaPage implements OnInit {
  protected readonly biblioteca = inject(BibliotecaService);
  protected readonly disponible = this.biblioteca.disponible;
  protected readonly tipos = TIPOS_BIBLIOTECA;
  protected readonly tipo = signal<TipoBiblioteca>('diagnostico');
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly info = computed(() => this.tipos.find((t) => t.id === this.tipo()) ?? this.tipos[0]);

  /** Filas de la lista según el tipo elegido. */
  protected readonly filas = computed(() => {
    switch (this.tipo()) {
      case 'diagnostico':
        return this.biblioteca.diagnosticos().map((d) => {
          const rel = this.biblioteca.relacionDe(d.id);
          const n = rel.resultados.length + rel.intervenciones.length;
          return { id: d.id, titulo: enunciado(d), detalle: n ? `${n} relacionados` : 'Sin relaciones' };
        });
      case 'resultado':
        return this.biblioteca.resultados().map((r) => ({ id: r.id, titulo: r.titulo, detalle: `${r.indicadores.length} indicadores` }));
      default:
        return this.biblioteca.intervenciones().map((i) => ({ id: i.id, titulo: i.titulo, detalle: `${i.actividades.length} actividades` }));
    }
  });

  async ngOnInit(): Promise<void> {
    if (this.disponible) {
      try {
        await this.biblioteca.cargar();
      } catch {
        this.error.set(true);
      }
    }
    this.cargando.set(false);
  }

  protected elegirTipo(evento: Event): void {
    this.tipo.set(((evento as CustomEvent<{ value?: string }>).detail.value ?? 'diagnostico') as TipoBiblioteca);
  }
}
