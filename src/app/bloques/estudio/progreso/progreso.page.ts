import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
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
  IonProgressBar,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Flashcard, PreguntaEstudio, calcularProgreso } from '../../../core/modelos/estudio';
import { EstudioService } from '../../../core/servicios/estudio.service';
import { ProgresoEstudioService } from '../../../core/servicios/progreso-estudio.service';

/** Avance de estudio por tema (AMBO-313). Se guarda en el teléfono. */
@Component({
  selector: 'app-progreso-estudio',
  templateUrl: './progreso.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonProgressBar,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class ProgresoEstudioPage implements OnInit {
  private readonly estudio = inject(EstudioService);
  private readonly progreso = inject(ProgresoEstudioService);

  private readonly tarjetas = signal<Flashcard[]>([]);
  private readonly preguntas = signal<PreguntaEstudio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly confirmando = signal(false);

  protected readonly filas = computed(() =>
    calcularProgreso(this.tarjetas(), this.preguntas(), this.progreso.sabidas(), this.progreso.respuestas()).filter(
      (f) => f.tarjetas + f.preguntas > 0,
    ),
  );
  protected readonly general = computed(() => {
    const f = this.filas();
    const total = f.reduce((a, x) => a + x.tarjetas + x.preguntas, 0);
    const hecho = f.reduce((a, x) => a + x.sabidas + x.acertadas, 0);
    return total ? Math.round((hecho / total) * 100) : 0;
  });

  ngOnInit(): void {
    forkJoin([this.estudio.flashcards(), this.estudio.preguntas()]).subscribe({
      next: ([f, p]) => {
        this.tarjetas.set(f.tarjetas);
        this.preguntas.set(p.preguntas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  /** Primer toque pide confirmación; el segundo borra. */
  protected reiniciar(): void {
    if (!this.confirmando()) {
      this.confirmando.set(true);
      return;
    }
    this.progreso.reiniciar();
    this.confirmando.set(false);
  }
}
