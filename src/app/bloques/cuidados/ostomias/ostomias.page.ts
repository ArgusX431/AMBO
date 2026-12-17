import { Component } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';
import { IlustracionOstomiaComponent } from './ilustracion-ostomia.component';

/** Ostomías y traqueostomía (AMBO-157): fichas de cuidados y signos de alarma (assets/contenido/ostomias.json). */
@Component({
  selector: 'app-ostomias',
  templateUrl: './ostomias.page.html',
  imports: [ListaFichasComponent, IlustracionOstomiaComponent, IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class OstomiasPage {}
