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
import { clipboardOutline, libraryOutline, searchOutline } from 'ionicons/icons';

/** Bloque PAE: índice de sus herramientas. */
@Component({
  selector: 'app-pae',
  templateUrl: './pae.page.html',
  styleUrls: ['./pae.page.scss'],
  imports: [RouterLink, IonRouterLink, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonItem, IonIcon, IonLabel],
})
export class PaePage {
  constructor() {
    addIcons({ searchOutline, libraryOutline, clipboardOutline });
  }
}
