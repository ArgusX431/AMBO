import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFooter,
  IonHeader,
  IonNote,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PreguntaEstudio, TEMAS_ESTUDIO } from '../../../core/modelos/estudio';
import { EstudioService } from '../../../core/servicios/estudio.service';
import { ProgresoEstudioService } from '../../../core/servicios/progreso-estudio.service';

/** Preguntas de opción múltiple con la explicación de cada respuesta (AMBO-311). */
@Component({
  selector: 'app-preguntas',
  templateUrl: './preguntas.page.html',
  styleUrls: ['./preguntas.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonFooter, IonButton, IonChip, IonNote, IonSpinner, IonText],
})
export class PreguntasPage implements OnInit {
  private readonly estudio = inject(EstudioService);
  private readonly progreso = inject(ProgresoEstudioService);

  protected readonly temas = TEMAS_ESTUDIO;
  protected readonly todas = signal<PreguntaEstudio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly tema = signal<string | null>(null);
  protected readonly indice = signal(0);
  protected readonly elegida = signal<number | null>(null);
  protected readonly aciertos = signal(0);
  protected readonly respondidas = signal(0);

  protected readonly lista = computed(() => {
    const t = this.tema();
    return t ? this.todas().filter((p) => p.tema === t) : this.todas();
  });
  protected readonly actual = computed(() => this.lista()[this.indice()] ?? null);
  protected readonly respondida = computed(() => this.elegida() !== null);
  protected readonly esUltima = computed(() => this.indice() >= this.lista().length - 1);

  ngOnInit(): void {
    this.estudio.preguntas().subscribe({
      next: (p) => {
        this.todas.set(p.preguntas);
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
    this.indice.set(0);
    this.elegida.set(null);
    this.aciertos.set(0);
    this.respondidas.set(0);
  }

  protected responder(i: number): void {
    const p = this.actual();
    if (!p || this.respondida()) return;
    this.elegida.set(i);
    const ok = i === p.correcta;
    this.respondidas.update((n) => n + 1);
    if (ok) this.aciertos.update((n) => n + 1);
    this.progreso.registrarRespuesta(p.id, ok);
  }

  protected siguiente(): void {
    if (this.esUltima()) {
      this.indice.set(0);
    } else {
      this.indice.update((i) => i + 1);
    }
    this.elegida.set(null);
  }

  protected claseOpcion(i: number): string {
    const p = this.actual();
    if (!p || !this.respondida()) return 'opcion';
    if (i === p.correcta) return 'opcion correcta';
    return i === this.elegida() ? 'opcion incorrecta' : 'opcion';
  }
}
