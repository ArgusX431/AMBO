import { Component, computed, inject, input, signal } from '@angular/core';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { BalanceService } from '../../../core/servicios/balance.service';
import { formatearNumero } from '../../../core/utilidades/numeros';
import { SeccionBalanceComponent } from './seccion-balance.component';
import { ContenidoFicha, GuardarEnFichaComponent } from '../../../shared/guardar-en-ficha/guardar-en-ficha.component';

/** Balance hídrico del turno (AMBO-53 a AMBO-55). */
@Component({
  selector: 'app-balance-hidrico',
  templateUrl: './balance-hidrico.page.html',
  styleUrls: ['../calculadora.scss', './balance-hidrico.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonButton, SeccionBalanceComponent, GuardarEnFichaComponent],
})
export class BalanceHidricoPage {
  protected readonly balance = inject(BalanceService);

  /** Desde una ficha de solución (?tipo=parenteral&ml=500&detalle=...): precarga un ingreso. */
  readonly tipo = input<string | undefined>(undefined);
  readonly ml = input<string | undefined>(undefined);
  readonly detalle = input<string | undefined>(undefined);
  protected readonly precargaIngreso = computed(() =>
    this.ml() || this.detalle() ? { tipo: this.tipo(), ml: this.ml(), detalle: this.detalle() } : null,
  );
  protected readonly formatearNumero = formatearNumero;
  /** Balance para guardar en la ficha de un paciente (AMBO-252). */
  protected readonly paraFicha = computed<ContenidoFicha>(() => {
    const r = this.balance.resumen();
    return { tipo: 'balance', datos: { ingresos: r.totalIngresos, egresos: r.totalEgresos, texto: r.texto } };
  });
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
