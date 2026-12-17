import { Component } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { SISTEMAS_CUIDADOS } from '../../../core/modelos/cuidados-sistema';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';

/** Biblioteca de cuidados por sistema (AMBO-196). Contenido en assets/contenido/cuidados-sistema.json. */
@Component({
  selector: 'app-cuidados-sistema',
  templateUrl: './cuidados-sistema.page.html',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, AvisoComponent, ListaFichasComponent],
})
export class CuidadosSistemaPage {
  protected readonly sistemas = SISTEMAS_CUIDADOS;
}
