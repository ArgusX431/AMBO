import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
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
  IonIcon,
  IonItem,
  IonLabel,
  IonRouterLink,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { fileTrayFullOutline } from 'ionicons/icons';
import { PaqueteApositos } from '../../../core/modelos/aposito.model';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';

/** Tipos de apósito (AMBO-164); cada uno enlaza al apósito en la bandeja de curaciones. */
@Component({
  selector: 'app-apositos',
  templateUrl: './apositos.page.html',
  styleUrls: ['../estadios-lpp/estadios-lpp.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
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
    IonItem,
    IonIcon,
    IonLabel,
    AvisoComponent,
  ],
})
export class ApositosPage implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly datos = signal<PaqueteApositos | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);

  constructor() {
    addIcons({ fileTrayFullOutline });
  }

  ngOnInit(): void {
    this.http.get<PaqueteApositos>('assets/heridas/apositos.json').subscribe({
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
