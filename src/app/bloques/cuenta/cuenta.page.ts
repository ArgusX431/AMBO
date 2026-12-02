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
import { documentTextOutline, shieldCheckmarkOutline } from 'ionicons/icons';

/** Documento legal que se lista en esta pantalla. */
interface EnlaceLegal {
  id: string;
  titulo: string;
  icono: string;
}

/** Bloque 14: cuenta y privacidad. Por ahora, los documentos legales. */
@Component({
  selector: 'app-cuenta',
  templateUrl: './cuenta.page.html',
  styleUrls: ['./cuenta.page.scss'],
  imports: [
    RouterLink, IonRouterLink, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonList, IonListHeader, IonItem, IonIcon, IonLabel,
  ],
})
export class CuentaPage {
  protected readonly documentos: EnlaceLegal[] = [
    { id: 'terminos', titulo: 'Términos de uso y aviso legal', icono: 'document-text-outline' },
    { id: 'privacidad', titulo: 'Política de privacidad', icono: 'shield-checkmark-outline' },
  ];

  constructor() {
    addIcons({ shieldCheckmarkOutline, documentTextOutline });
  }
}
