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
  IonMenuButton,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { journalOutline, statsChartOutline, timerOutline, albumsOutline, checkboxOutline, bookOutline, briefcaseOutline, footstepsOutline, helpCircleOutline, peopleOutline, pulseOutline } from 'ionicons/icons';

/** Bloque Estudio y prácticas: índice de sus módulos. */
@Component({
  selector: 'app-estudio',
  templateUrl: './estudio.page.html',
  styleUrls: ['./estudio.page.scss'],
  imports: [RouterLink, IonRouterLink, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonItem, IonIcon, IonLabel],
})
export class EstudioPage {
  constructor() {
    addIcons({ journalOutline, statsChartOutline, timerOutline, albumsOutline, checkboxOutline, bookOutline, peopleOutline, briefcaseOutline, pulseOutline, footstepsOutline, helpCircleOutline });
  }
}
