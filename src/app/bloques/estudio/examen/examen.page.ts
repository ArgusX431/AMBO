import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  PreguntaEstudio,
  SEGUNDOS_POR_PREGUNTA,
  TEMAS_ESTUDIO,
  armarExamen,
  formatoTiempo,
  puntaje,
} from '../../../core/modelos/estudio';
import { EstudioService } from '../../../core/servicios/estudio.service';
import { ProgresoEstudioService } from '../../../core/servicios/progreso-estudio.service';

type Fase = 'configurar' | 'rindiendo' | 'resultado';

/** Modo examen: preguntas al azar, con tiempo, y al final el puntaje con las respuestas (AMBO-312). */
@Component({
  selector: 'app-examen',
  templateUrl: './examen.page.html',
  styleUrls: ['./examen.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonFooter,
    IonButton,
    IonSelect,
    IonSelectOption,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner,
    IonText,
  ],
})
export class ExamenPage implements OnInit, OnDestroy {
  private readonly estudio = inject(EstudioService);
  private readonly progreso = inject(ProgresoEstudioService);
  private reloj?: ReturnType<typeof setInterval>;

  protected readonly temas = TEMAS_ESTUDIO;
  protected readonly cantidades = [5, 10, 20];
  protected readonly formatoTiempo = formatoTiempo;

  protected readonly todas = signal<PreguntaEstudio[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly fase = signal<Fase>('configurar');
  protected readonly tema = signal<string | null>(null);
  protected readonly cantidad = signal(10);
  protected readonly examen = signal<PreguntaEstudio[]>([]);
  protected readonly respuestas = signal<(number | null)[]>([]);
  protected readonly indice = signal(0);
  protected readonly restante = signal(0);
  protected readonly seAcaboElTiempo = signal(false);

  protected readonly disponibles = computed(() => {
    const t = this.tema();
    return t ? this.todas().filter((p) => p.tema === t).length : this.todas().length;
  });
  protected readonly actual = computed(() => this.examen()[this.indice()] ?? null);
  protected readonly aciertos = computed(() => this.examen().filter((p, i) => this.respuestas()[i] === p.correcta).length);
  protected readonly nota = computed(() => puntaje(this.aciertos(), this.examen().length));
  protected readonly sinResponder = computed(() => this.respuestas().filter((r) => r === null).length);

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

  ngOnDestroy(): void {
    this.pararReloj();
  }

  protected elegirTema(evento: Event): void {
    const v = (evento as CustomEvent<{ value?: string }>).detail.value;
    this.tema.set(v && v !== 'todos' ? v : null);
  }

  protected elegirCantidad(evento: Event): void {
    this.cantidad.set(Number((evento as CustomEvent<{ value?: number }>).detail.value) || 10);
  }

  protected empezar(): void {
    const preguntas = armarExamen(this.todas(), this.tema(), this.cantidad());
    if (!preguntas.length) return;
    this.examen.set(preguntas);
    this.respuestas.set(preguntas.map(() => null));
    this.indice.set(0);
    this.seAcaboElTiempo.set(false);
    this.restante.set(preguntas.length * SEGUNDOS_POR_PREGUNTA);
    this.fase.set('rindiendo');
    this.pararReloj();
    this.reloj = setInterval(() => {
      this.restante.update((s) => s - 1);
      if (this.restante() <= 0) {
        this.seAcaboElTiempo.set(true);
        this.terminar();
      }
    }, 1000);
  }

  protected responder(opcion: number): void {
    this.respuestas.update((r) => r.map((v, i) => (i === this.indice() ? opcion : v)));
  }

  protected irA(i: number): void {
    if (i >= 0 && i < this.examen().length) this.indice.set(i);
  }

  protected terminar(): void {
    this.pararReloj();
    this.examen().forEach((p, i) => {
      const r = this.respuestas()[i];
      if (r !== null) this.progreso.registrarRespuesta(p.id, r === p.correcta);
    });
    this.fase.set('resultado');
  }

  protected otraVez(): void {
    this.fase.set('configurar');
  }

  private pararReloj(): void {
    if (this.reloj) clearInterval(this.reloj);
    this.reloj = undefined;
  }
}
