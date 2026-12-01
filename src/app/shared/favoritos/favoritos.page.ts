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
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { FichaEncontrada, ModuloId } from '../../core/modelos/ficha.model';
import { buscarModulo } from '../../core/modelos/modulos';
import { ContenidoService } from '../../core/servicios/contenido.service';
import { FavoritosService } from '../../core/servicios/favoritos.service';

/** Las fichas marcadas con la estrella. Ruta: /favoritos */
@Component({
  selector: 'app-favoritos',
  templateUrl: './favoritos.page.html',
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonSpinner,
    IonText,
  ],
})
export class FavoritosPage implements OnInit {
  private readonly contenido = inject(ContenidoService);
  private readonly favoritos = inject(FavoritosService);

  private readonly todas = signal<FichaEncontrada[]>([]);
  protected readonly cargando = signal(true);
  /** Las favoritas, ordenadas por título. Si se quita una, desaparece de la lista. */
  protected readonly lista = computed(() => {
    const claves = new Set(this.favoritos.claves());
    return this.todas()
      .filter((r) => claves.has(FavoritosService.clave(r.paquete, r.ficha.id)))
      .sort((a, b) => a.ficha.titulo.localeCompare(b.ficha.titulo, 'es'));
  });

  ngOnInit(): void {
    this.contenido.obtenerTodasLasFichas().subscribe({
      next: (todas) => {
        this.todas.set(todas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected nombreModulo(id: ModuloId): string {
    return buscarModulo(id)?.titulo ?? id;
  }

  protected iconoModulo(id: ModuloId): string {
    return buscarModulo(id)?.icono ?? 'document-text-outline';
  }
}
