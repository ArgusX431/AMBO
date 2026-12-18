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
import { alertCircleOutline, calendarOutline, eyedropOutline, handLeftOutline, shieldHalfOutline, shirtOutline, trashOutline } from 'ionicons/icons';

/** Bloque 9: bioseguridad y prevención (AMBO-223). Índice de los módulos del bloque. */
@Component({
  selector: 'app-bioseguridad',
  templateUrl: './bioseguridad.page.html',
  styleUrls: ['./bioseguridad.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonButtons,
    IonMenuButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    IonListHeader,
    IonItem,
    IonIcon,
    IonLabel,
  ],
})
export class BioseguridadPage {
  constructor() {
    addIcons({ alertCircleOutline, calendarOutline, eyedropOutline, shieldHalfOutline, handLeftOutline, shirtOutline, trashOutline });
  }
}
