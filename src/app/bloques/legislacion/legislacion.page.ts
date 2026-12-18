import { Component } from '@angular/core';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';
import { JURISDICCIONES } from '../../core/modelos/legislacion';
import { AvisoComponent } from '../../shared/aviso/aviso.component';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';

/** Bloque Legislación: leyes con filtro por jurisdicción (AMBO-238). */
@Component({
  selector: 'app-legislacion',
  templateUrl: './legislacion.page.html',
  styleUrls: ['./legislacion.page.scss'],
  imports: [IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar, AvisoComponent, ListaFichasComponent],
})
export class LegislacionPage {
  protected readonly jurisdicciones = JURISDICCIONES;
}
