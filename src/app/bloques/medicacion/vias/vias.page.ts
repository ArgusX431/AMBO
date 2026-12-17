import { Component } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';
import { IlustracionViaComponent } from './ilustracion-via.component';

/** Vías de administración (AMBO-128): fichas del motor de contenido (assets/contenido/vias.json). Sin dosis. */
@Component({
  selector: 'app-vias',
  templateUrl: './vias.page.html',
  imports: [AvisoComponent, ListaFichasComponent, IlustracionViaComponent, IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class ViasPage {}
