import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRouterLink,
  IonSearchbar,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { FichaEncontrada, ModuloId } from '../../core/modelos/ficha.model';
import { buscarModulo } from '../../core/modelos/modulos';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { coincide, normalizar } from '../../core/utilidades/filtrar-fichas';

/** Busca en las fichas de todos los módulos a la vez. Ruta: /buscar */
@Component({
  selector: 'app-busqueda-global',
  templateUrl: './busqueda-global.page.html',
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonSpinner,
    IonText,
  ],
})
export class BusquedaGlobalPage implements OnInit {
  private readonly contenido = inject(ContenidoService);

  protected readonly todas = signal<FichaEncontrada[]>([]);
  protected readonly texto = signal('');
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly hayTexto = computed(() => normalizar(this.texto()) !== '');
  /** Con el buscador vacío no se muestra nada: hay que escribir algo. */
  protected readonly resultados = computed(() =>
    this.hayTexto() ? this.todas().filter((r) => coincide(r.ficha, this.texto())) : [],
  );

  ngOnInit(): void {
    this.contenido.obtenerTodasLasFichas().subscribe({
      next: (todas) => {
        this.todas.set(todas);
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

  protected nombreModulo(id: ModuloId): string {
    return buscarModulo(id)?.titulo ?? id;
  }

  protected iconoModulo(id: ModuloId): string {
    return buscarModulo(id)?.icono ?? 'document-text-outline';
  }
}
