import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  barChartOutline,
  eyedropOutline,
  handLeftOutline,
  medicalOutline,
  speedometerOutline,
  swapHorizontalOutline,
  waterOutline,
} from 'ionicons/icons';
import { CALCULADORAS } from '../../core/modelos/calculadoras';

/** Inicio del bloque "Herramientas de cálculo": el menú con todas las calculadoras. */
@Component({
  selector: 'app-calculos',
  templateUrl: './calculos.page.html',
  styleUrls: ['./calculos.page.scss'],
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
    IonItem,
    IonIcon,
    IonLabel,
    IonBadge,
  ],
})
export class CalculosPage {
  protected readonly calculadoras = CALCULADORAS;

  constructor() {
    addIcons({
      speedometerOutline,
      waterOutline,
      eyedropOutline,
      swapHorizontalOutline,
      medicalOutline,
      handLeftOutline,
      barChartOutline,
    });
  }
}
