import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';

/**
 * Evaluación neurológica (AMBO-144): fichas del motor de contenido (assets/contenido/neurologica.json)
 * y accesos a lo que ya existe en Valoración: la escala de Glasgow y la regla de pupilas.
 */
@Component({
  selector: 'app-neurologica',
  templateUrl: './neurologica.page.html',
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    ListaFichasComponent,
  ],
})
export class NeurologicaPage {}
