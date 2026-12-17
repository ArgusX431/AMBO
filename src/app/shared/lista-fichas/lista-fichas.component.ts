import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonChip,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonRouterLink,
  IonSearchbar,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { Ficha } from '../../core/modelos/ficha.model';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { agruparPorCategoria } from '../../core/utilidades/agrupar-fichas';
import { filtrarFichas } from '../../core/utilidades/filtrar-fichas';

@Component({
  selector: 'app-lista-fichas',
  templateUrl: './lista-fichas.component.html',
  styleUrls: ['./lista-fichas.component.scss'],
  imports: [RouterLink, IonRouterLink, IonChip, IonSearchbar, IonList, IonItem, IonItemDivider, IonLabel, IonSpinner, IonText],
})
export class ListaFichasComponent implements OnInit {
  private readonly contenido = inject(ContenidoService);

  /** Nombre del JSON a mostrar (sin ".json"). Cada ficha abre /ficha/<paquete>/<id>. */
  readonly paquete = input.required<string>();
  /** Si se pasa, muestra un filtro con estas categorías (por ejemplo, los servicios de Patologías). */
  readonly categorias = input<readonly string[]>([]);
  /** Categoría elegida en el filtro; null = todas. */
  readonly categoriaElegida = signal<string | null>(null);

  protected readonly fichas = signal<Ficha[]>([]);
  protected readonly texto = signal('');
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly resultados = computed(() => {
    const categoria = this.categoriaElegida();
    const fichas = categoria ? this.fichas().filter((f) => f.categoria === categoria) : this.fichas();
    return filtrarFichas(fichas, this.texto());
  });
  /** Los resultados agrupados por categoría (si las fichas la tienen). */
  protected readonly grupos = computed(() => agruparPorCategoria(this.resultados()));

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

  elegirCategoria(categoria: string | null): void {
    this.categoriaElegida.set(this.categoriaElegida() === categoria ? null : categoria);
  }

  protected buscar(evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: string | null }>).detail.value;
    this.texto.set(valor ?? '');
  }
}