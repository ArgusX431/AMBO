import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkboxOutline, gitBranchOutline, happyOutline, heartOutline, medkitOutline } from 'ionicons/icons';

/** Bloque 8: herramientas de emergencia. */
@Component({
  selector: 'app-emergencias',
  templateUrl: './emergencias.page.html',
  styleUrls: ['./emergencias.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonIcon,
    IonLabel,
  ],
})
export class EmergenciasPage {
  /** Fichas de assets/contenido/emergencias.json (AMBO-94). */
  protected readonly algoritmos = [
    { id: 'algoritmo-svb-adulto', titulo: 'Soporte vital básico: adulto' },
    { id: 'algoritmo-svb-pediatrico', titulo: 'Soporte vital básico: niño y lactante' },
    { id: 'algoritmo-reanimacion-neonatal', titulo: 'Reanimación neonatal: pasos iniciales' },
  ];

  constructor() {
    addIcons({ heartOutline, checkboxOutline, gitBranchOutline, happyOutline, medkitOutline });
  }
}
