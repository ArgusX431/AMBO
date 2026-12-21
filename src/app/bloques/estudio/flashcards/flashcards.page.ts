import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonFooter,
  IonHeader,
  IonLabel,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Flashcard, ROTACIONES_ESTUDIO, TEMAS_ESTUDIO, filtrarFlashcards } from '../../../core/modelos/estudio';
import { EstudioService } from '../../../core/servicios/estudio.service';
import { ProgresoEstudioService } from '../../../core/servicios/progreso-estudio.service';

/** Flashcards por tema y por rotación, que se pueden marcar como sabidas (AMBO-310). */
@Component({
  selector: 'app-flashcards',
  templateUrl: './flashcards.page.html',
  styleUrls: ['./flashcards.page.scss'],
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonFooter,
    IonButton,
    IonCard,
    IonCardContent,
    IonChip,
    IonLabel,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonText,
  ],
})
export class FlashcardsPage implements OnInit {
  private readonly estudio = inject(EstudioService);
  protected readonly progreso = inject(ProgresoEstudioService);

  protected readonly temas = TEMAS_ESTUDIO;
  protected readonly rotaciones = ROTACIONES_ESTUDIO;
  protected readonly todas = signal<Flashcard[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly tema = signal<string | null>(null);
  protected readonly rotacion = signal<string | null>(null);
  protected readonly ocultarSabidas = signal(false);
  protected readonly indice = signal(0);
  protected readonly dada = signal(false);

  protected readonly mazo = computed(() => {
    const filtradas = filtrarFlashcards(this.todas(), this.tema(), this.rotacion());
    return this.ocultarSabidas() ? filtradas.filter((t) => !this.progreso.sabidas().has(t.id)) : filtradas;
  });
  protected readonly actual = computed(() => this.mazo()[Math.min(this.indice(), this.mazo().length - 1)] ?? null);
  protected readonly sabidasDelMazo = computed(
    () => filtrarFlashcards(this.todas(), this.tema(), this.rotacion()).filter((t) => this.progreso.sabidas().has(t.id)).length,
  );

  ngOnInit(): void {
    this.estudio.flashcards().subscribe({
      next: (p) => {
        this.todas.set(p.tarjetas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  protected elegirTema(t: string | null): void {
    this.tema.set(t);
    this.reiniciar();
  }

  protected elegirRotacion(evento: Event): void {
    const v = (evento as CustomEvent<{ value?: string }>).detail.value;
    this.rotacion.set(v && v !== 'todas' ? v : null);
    this.reiniciar();
  }

  protected alternarOcultar(): void {
    this.ocultarSabidas.update((v) => !v);
    this.reiniciar();
  }

  protected girar(): void {
    this.dada.update((v) => !v);
  }

  protected anterior(): void {
    if (this.indice() > 0) {
      this.indice.update((i) => i - 1);
      this.dada.set(false);
    }
  }

  protected siguiente(): void {
    if (this.indice() < this.mazo().length - 1) {
      this.indice.update((i) => i + 1);
      this.dada.set(false);
    }
  }

  protected marcar(): void {
    const t = this.actual();
    if (!t) return;
    this.progreso.alternarSabida(t.id);
    if (this.ocultarSabidas()) {
      this.indice.set(Math.min(this.indice(), Math.max(0, this.mazo().length - 1)));
      this.dada.set(false);
    }
  }

  private reiniciar(): void {
    this.indice.set(0);
    this.dada.set(false);
  }
}
