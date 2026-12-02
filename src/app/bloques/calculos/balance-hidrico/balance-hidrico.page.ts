import { Component } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { SeccionBalanceComponent } from './seccion-balance.component';

/** Balance hídrico del turno (AMBO-53 a AMBO-55). */
@Component({
  selector: 'app-balance-hidrico',
  templateUrl: './balance-hidrico.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, SeccionBalanceComponent],
})
export class BalanceHidricoPage {}
