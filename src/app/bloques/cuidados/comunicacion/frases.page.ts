import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CodigoIdioma, PaqueteFrases } from '../../../core/modelos/frase.model';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';

/** Frases para comunicarse con pacientes que hablan otro idioma (AMBO-210). */
@Component({
  selector: 'app-frases',
  templateUrl: './frases.page.html',
  styleUrls: ['./frases.page.scss'],
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonLabel, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar, AvisoComponent],
})
export class FrasesPage implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly datos = signal<PaqueteFrases | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  readonly idioma = signal<CodigoIdioma>('pt');
  protected readonly nombreIdioma = computed(() => this.datos()?.idiomas.find((i) => i.codigo === this.idioma())?.nombre ?? '');

  ngOnInit(): void {
    this.http.get<PaqueteFrases>('assets/comunicacion/frases.json').subscribe({
      next: (d) => {
        this.datos.set(d);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  elegirIdioma(evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: unknown }>).detail?.value;
    if (valor === 'pt' || valor === 'gn' || valor === 'qu') this.idioma.set(valor);
  }
}
