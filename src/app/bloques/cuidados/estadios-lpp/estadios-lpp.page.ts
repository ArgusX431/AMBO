import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PaqueteEstadiosLpp } from '../../../core/modelos/estadio-lpp.model';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { CAPAS_LPP, IlustracionLppComponent } from './ilustracion-lpp.component';

/** Estadios de lesiones por presión con un dibujo de cada uno (AMBO-162). */
@Component({
  selector: 'app-estadios-lpp',
  templateUrl: './estadios-lpp.page.html',
  styleUrls: ['./estadios-lpp.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSpinner,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    AvisoComponent,
    IlustracionLppComponent,
  ],
})
export class EstadiosLppPage implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly datos = signal<PaqueteEstadiosLpp | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly capas = CAPAS_LPP;

  ngOnInit(): void {
    this.http.get<PaqueteEstadiosLpp>('assets/heridas/estadios-lpp.json').subscribe({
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
}
