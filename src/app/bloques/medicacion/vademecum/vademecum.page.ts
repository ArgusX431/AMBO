import { Component } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';

/**
 * Vademécum (AMBO-112): fichas de fármacos de uso hospitalario frecuente, armadas desde
 * assets/contenido/vademecum.json. Sin dosis: familia, presentación, vías, reconstitución, dilución y cuidados.
 */
@Component({
  selector: 'app-vademecum',
  templateUrl: './vademecum.page.html',
  imports: [AvisoComponent, ListaFichasComponent, IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class VademecumPage {}
