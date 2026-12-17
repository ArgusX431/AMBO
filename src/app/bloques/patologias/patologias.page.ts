import { Component } from '@angular/core';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';
import { SERVICIOS_PATOLOGIAS } from '../../core/modelos/patologias';
import { AvisoComponent } from '../../shared/aviso/aviso.component';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';

/** Bloque 6: patologías, con filtro por servicio y buscador (AMBO-180). Contenido en assets/contenido/patologias.json. */
@Component({
  selector: 'app-patologias',
  templateUrl: './patologias.page.html',
  styleUrls: ['./patologias.page.scss'],
  imports: [IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, AvisoComponent, ListaFichasComponent],
})
export class PatologiasPage {
  protected readonly servicios = SERVICIOS_PATOLOGIAS;
}
