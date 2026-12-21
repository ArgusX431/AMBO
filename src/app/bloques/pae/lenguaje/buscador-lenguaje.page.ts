import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSearchbar,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DominioOmaha, PaqueteOmaha, ProblemaOmaha } from '../../../core/modelos/omaha';
import { ArmarEnunciadoComponent } from './armar-enunciado.component';
import { LenguajeService } from '../../../core/servicios/lenguaje.service';
import { ResultadoLenguaje, buscarLenguaje, resultadosOmaha } from '../../../core/utilidades/buscar-lenguaje';

/** Buscador de lenguaje enfermero (AMBO-275). Por ahora busca en el sistema Omaha; la biblioteca personal se suma con la base de datos. */
@Component({
  selector: 'app-buscador-lenguaje',
  templateUrl: './buscador-lenguaje.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonChip,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonBadge,
    IonNote,
    IonSpinner,
    IonText,
    ArmarEnunciadoComponent,
  ],
})
export class BuscadorLenguajePage implements OnInit {
  private readonly lenguaje = inject(LenguajeService);

  protected readonly paquete = signal<PaqueteOmaha | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly texto = signal('');
  protected readonly dominio = signal<DominioOmaha | null>(null);
  /** Problema con el armador de enunciado abierto. */
  protected readonly abierto = signal<string | null>(null);

  private readonly todos = computed<ResultadoLenguaje[]>(() => {
    const p = this.paquete();
    return p ? resultadosOmaha(p) : [];
  });
  protected readonly resultados = computed(() => buscarLenguaje(this.todos(), this.texto(), this.dominio()));

  ngOnInit(): void {
    this.lenguaje.cargarOmaha().subscribe({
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

  protected alternar(id: string): void {
    this.abierto.set(this.abierto() === id ? null : id);
  }

  protected problemaDe(id: string): ProblemaOmaha | undefined {
    return this.paquete()?.problemas.find((p) => p.id === id);
  }

  protected elegirDominio(d: DominioOmaha | null): void {
    this.dominio.set(d);
  }
}
