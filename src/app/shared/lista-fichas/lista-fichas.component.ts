import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { IonItem, IonLabel, IonList, IonSearchbar, IonSpinner, IonText } from '@ionic/angular';
import { Ficha } from '../../core/modelos/ficha.model';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { filtrarFichas } from '../../core/utilidades/filtrar-fichas';

@Component({
  selector: 'app-lista-fichas',
  templateUrl: './lista-fichas.component.html',
  imports: [IonSearchbar, IonList, IonItem, IonLabel, IonSpinner, IonText],
})
export class ListaFichasComponent implements OnInit {
  private readonly contenido = inject(ContenidoService);

  /** Nombre del JSON a mostrar (sin ".json"). */
  readonly paquete = input.required<string>();
  /** Avisa qué ficha tocó el usuario (lo va a usar la vista de ficha, AMBO-23). */
  readonly fichaSeleccionada = output<Ficha>();

  protected readonly fichas = signal<Ficha[]>([]);
  protected readonly texto = signal('');
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly resultados = computed(() => filtrarFichas(this.fichas(), this.texto()));

  ngOnInit(): void {
    this.contenido.obtenerFichas(this.paquete()).subscribe({
      next: (fichas) => {
        this.fichas.set(fichas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  protected buscar(evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: string | null }>).detail.value;
    this.texto.set(valor ?? '');
  }
}