import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import {
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { ClaseMovimiento, TIPOS, nombreTipo } from '../../../core/calculos/balance';
import { BalanceService } from '../../../core/servicios/balance.service';
import { valorDe } from '../../../core/utilidades/campos';
import { formatearNumero } from '../../../core/utilidades/numeros';

/** Lista y formulario de ingresos o de egresos del balance hídrico. */
@Component({
  selector: 'app-seccion-balance',
  templateUrl: './seccion-balance.component.html',
  styleUrls: ['../calculadora.scss'],
  imports: [IonList, IonListHeader, IonItem, IonLabel, IonNote, IonSelect, IonSelectOption, IonInput, IonButton, IonIcon],
})
export class SeccionBalanceComponent implements OnInit {
  private readonly balance = inject(BalanceService);

  readonly clase = input.required<ClaseMovimiento>();
  /** Datos para precargar el formulario (desde una ficha de solución). */
  readonly precarga = input<{ tipo?: string; ml?: string; detalle?: string } | null>(null);

  protected readonly tipos = computed(() => TIPOS[this.clase()]);
  protected readonly titulo = computed(() => (this.clase() === 'ingreso' ? 'Ingresos' : 'Egresos'));
  protected readonly movimientos = computed(() =>
    this.clase() === 'ingreso' ? this.balance.ingresos() : this.balance.egresos(),
  );
  protected readonly total = computed(() => this.movimientos().reduce((suma, m) => suma + m.ml, 0));

  readonly tipo = signal('');
  readonly ml = signal('');
  readonly detalle = signal('');
  protected readonly error = signal<string | null>(null);

  protected readonly valorDe = valorDe;
  protected readonly formatearNumero = formatearNumero;
  protected readonly nombreTipo = nombreTipo;

  constructor() {
    addIcons({ trashOutline });
  }

  ngOnInit(): void {
    const datos = this.precarga();
    if (!datos) return;
    if (datos.tipo && this.tipos().some((t) => t.id === datos.tipo)) this.tipo.set(datos.tipo);
    if (datos.ml) this.ml.set(datos.ml);
    if (datos.detalle) this.detalle.set(datos.detalle);
  }

  agregar(): void {
    const error = this.balance.agregar(this.clase(), this.tipo(), this.ml(), this.detalle());
    this.error.set(error);
    if (!error) {
      this.ml.set('');
      this.detalle.set('');
    }
  }

  borrar(id: number): void {
    this.balance.borrar(id);
  }
}
