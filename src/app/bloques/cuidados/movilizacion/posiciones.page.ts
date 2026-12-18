import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DibujoPosicion, IlustracionPosicionComponent } from './ilustracion-posicion.component';

export interface PosicionDibujada {
  dibujo: DibujoPosicion;
  nombre: string;
  /** Id de la ficha en movilizacion.json. */
  ficha: string;
}

/** Las posiciones dibujadas, en el orden de las fichas. */
export const POSICIONES: readonly PosicionDibujada[] = [
  { dibujo: 'supino', nombre: 'Decúbito supino', ficha: 'mov-supino' },
  { dibujo: 'lateral', nombre: 'Decúbito lateral a 30°', ficha: 'mov-lateral' },
  { dibujo: 'prono', nombre: 'Decúbito prono', ficha: 'mov-prono' },
  { dibujo: 'fowler', nombre: 'Fowler y semi-Fowler', ficha: 'mov-fowler' },
  { dibujo: 'trendelenburg', nombre: 'Trendelenburg', ficha: 'mov-trendelenburg' },
  { dibujo: 'sims', nombre: 'Sims', ficha: 'mov-sims' },
];

/** Dibujos de las posiciones del paciente, cada uno con enlace a su ficha (AMBO-205). */
@Component({
  selector: 'app-posiciones',
  templateUrl: './posiciones.page.html',
  imports: [
    RouterLink,
    IonRouterLink,
    IonBackButton,
    IonButtons,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonTitle,
    IonToolbar,
    IlustracionPosicionComponent,
  ],
})
export class PosicionesPage {
  protected readonly posiciones = POSICIONES;
}
