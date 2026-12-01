import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonContent, IonList, IonListHeader, IonNote,
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterOutlet, IonRouterLink,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  calculatorOutline, medkitOutline, clipboardOutline, bandageOutline, flaskOutline,
  bodyOutline, heartOutline, pulseOutline, shieldCheckmarkOutline, timeOutline,
  documentTextOutline, schoolOutline, libraryOutline, lockClosedOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink, RouterLinkActive, IonApp, IonSplitPane, IonMenu, IonContent, IonList,
    IonListHeader, IonNote, IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterLink, IonRouterOutlet,
  ],
})
export class AppComponent {
  protected readonly appPages = [
    { title: 'Herramientas de cálculo', url: '/calculos', icon: 'calculator-outline' },
    { title: 'Medicación y terapia EV', url: '/medicacion', icon: 'medkit-outline' },
    { title: 'Valoración y escalas', url: '/valoracion', icon: 'clipboard-outline' },
    { title: 'Procedimientos y bandejas', url: '/procedimientos', icon: 'bandage-outline' },
    { title: 'Laboratorio y muestras', url: '/laboratorio', icon: 'flask-outline' },
    { title: 'Patologías', url: '/patologias', icon: 'body-outline' },
    { title: 'Cuidados generales', url: '/cuidados', icon: 'heart-outline' },
    { title: 'Emergencias y áreas especiales', url: '/emergencias', icon: 'pulse-outline' },
    { title: 'Bioseguridad y prevención', url: '/bioseguridad', icon: 'shield-checkmark-outline' },
    { title: 'Mi guardia', url: '/mi-guardia', icon: 'time-outline' },
    { title: 'PAE', url: '/pae', icon: 'document-text-outline' },
    { title: 'Estudio y prácticas', url: '/estudio', icon: 'school-outline' },
    { title: 'Legislación', url: '/legislacion', icon: 'library-outline' },
    { title: 'Cuenta y privacidad', url: '/cuenta', icon: 'lock-closed-outline' },
  ];

  constructor() {
    addIcons({
      calculatorOutline, medkitOutline, clipboardOutline, bandageOutline, flaskOutline,
      bodyOutline, heartOutline, pulseOutline, shieldCheckmarkOutline, timeOutline,
      documentTextOutline, schoolOutline, libraryOutline, lockClosedOutline,
    });
  }
}