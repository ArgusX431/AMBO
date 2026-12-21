import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { PaqueteGlosario, TIPOS_TERMINO, TipoTermino, buscarGlosario } from '../../../core/modelos/glosario';
import { GlosarioService } from '../../../core/servicios/glosario.service';

/** Glosario con buscador por sigla o significado (AMBO-318). */
@Component({
  selector: 'app-glosario',
  templateUrl: './glosario.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItem,
    IonNote,
    IonSpinner,
    IonText,
    AvisoComponent,
  ],
})
export class GlosarioPage implements OnInit {
  private readonly servicio = inject(GlosarioService);

  protected readonly tipos = TIPOS_TERMINO;
  protected readonly paquete = signal<PaqueteGlosario | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly texto = signal('');
  protected readonly tipo = signal<TipoTermino | 'todos'>('todos');
  protected readonly resultados = computed(() => {
    const p = this.paquete();
    const t = this.tipo();
    return p ? buscarGlosario(p.terminos, this.texto(), t === 'todos' ? null : t) : [];
  });

  ngOnInit(): void {
    this.servicio.cargar().subscribe({
      next: (p) => {
        this.paquete.set(p);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  protected buscar(evento: Event): void {
    this.texto.set((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected elegirTipo(evento: Event): void {
    this.tipo.set(((evento as CustomEvent<{ value?: string }>).detail.value ?? 'todos') as TipoTermino | 'todos');
  }
}
