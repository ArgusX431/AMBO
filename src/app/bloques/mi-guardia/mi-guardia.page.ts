import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, lockClosedOutline, notificationsOutline } from 'ionicons/icons';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { RecordatoriosService } from '../../core/servicios/recordatorios.service';
import { BalanceService } from '../../core/servicios/balance.service';
import { OpcionCierre, resumenEdadSexo, tareasDeGuardia } from '../../core/modelos/paciente';

type Vista = 'activas' | 'tareas' | 'archivadas';

/**
 * Mi guardia: pacientes a cargo (AMBO-254), tareas por horario (AMBO-255) con recordatorio sin datos del
 * paciente (AMBO-256), fichas archivadas (AMBO-249) y cierre de guardia (AMBO-259).
 */
@Component({
  selector: 'app-mi-guardia',
  templateUrl: './mi-guardia.page.html',
  styleUrls: ['./mi-guardia.page.scss'],
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItem,
    IonNote,
    IonButton,
    IonIcon,
    IonCheckbox,
    IonSpinner,
    IonText,
  ],
})
export class MiGuardiaPage implements OnInit {
  protected readonly pacientes = inject(PacientesService);
  protected readonly recordatorios = inject(RecordatoriosService);
  private readonly balance = inject(BalanceService);
  protected readonly disponible = this.pacientes.disponible;
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly vista = signal<Vista>('activas');
  protected readonly lista = computed(() => (this.vista() === 'archivadas' ? this.pacientes.archivadas() : this.pacientes.activas()));
  protected readonly tareas = computed(() => tareasDeGuardia(this.pacientes.activas()));
  protected readonly cierre = signal<OpcionCierre | null>(null);
  protected readonly confirmarCierre = signal(false);
  protected readonly mensajeCierre = signal('');
  protected readonly resumen = resumenEdadSexo;

  constructor() {
    addIcons({ addOutline, lockClosedOutline, notificationsOutline });
  }

  async ngOnInit(): Promise<void> {
    if (!this.disponible) {
      this.cargando.set(false);
      return;
    }
    try {
      await this.pacientes.cargar();
      await this.recordatorios.avisar();
    } catch {
      this.error.set(true);
    }
    this.cargando.set(false);
  }

  protected elegirVista(evento: Event): void {
    this.vista.set(((evento as CustomEvent<{ value?: string }>).detail.value ?? 'activas') as Vista);
  }

  protected async alternarTarea(fichaId: string, tareaId: string): Promise<void> {
    await this.pacientes.alternarTarea(fichaId, tareaId);
  }

  protected elegirCierre(opcion: OpcionCierre): void {
    this.cierre.set(opcion);
    this.confirmarCierre.set(false);
    this.mensajeCierre.set('');
  }

  /** Cierre de guardia (AMBO-259): el primer toque pide confirmación. También vacía el balance del turno. */
  protected async cerrarGuardia(): Promise<void> {
    const opcion = this.cierre();
    if (!opcion) return;
    if (!this.confirmarCierre()) {
      this.confirmarCierre.set(true);
      return;
    }
    const n = await this.pacientes.cerrarGuardia(opcion);
    this.balance.reiniciar();
    this.mensajeCierre.set(`Guardia cerrada: ${n} ${n === 1 ? 'ficha' : 'fichas'} ${opcion === 'archivar' ? (n === 1 ? 'archivada' : 'archivadas') : n === 1 ? 'borrada' : 'borradas'}.`);
    this.cierre.set(null);
    this.confirmarCierre.set(false);
  }
}
