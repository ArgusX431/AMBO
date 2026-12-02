import { Component, inject, signal } from '@angular/core';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { BalanceService } from '../../../core/servicios/balance.service';
import { formatearNumero } from '../../../core/utilidades/numeros';
import { SeccionBalanceComponent } from './seccion-balance.component';

/** Balance hídrico del turno (AMBO-53 a AMBO-55). */
@Component({
  selector: 'app-balance-hidrico',
  templateUrl: './balance-hidrico.page.html',
  styleUrls: ['../calculadora.scss', './balance-hidrico.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonButton, SeccionBalanceComponent],
})
export class BalanceHidricoPage {
  protected readonly balance = inject(BalanceService);
  protected readonly formatearNumero = formatearNumero;
  /** Pide confirmación antes de borrar todo el turno. */
  protected readonly confirmando = signal(false);

  nuevoTurno(): void {
    if (!this.confirmando()) {
      this.confirmando.set(true);
      return;
    }
    this.balance.reiniciar();
    this.confirmando.set(false);
  }

  cancelar(): void {
    this.confirmando.set(false);
  }
}
