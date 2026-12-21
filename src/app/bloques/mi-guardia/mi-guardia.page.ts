import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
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
import { addOutline, lockClosedOutline } from 'ionicons/icons';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { resumenEdadSexo } from '../../core/modelos/paciente';

type Vista = 'activas' | 'archivadas';

/** Mi guardia: pacientes a cargo del turno (AMBO-254) y fichas archivadas (AMBO-249). */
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
    IonSpinner,
    IonText,
  ],
})
export class MiGuardiaPage implements OnInit {
  protected readonly pacientes = inject(PacientesService);
  protected readonly disponible = this.pacientes.disponible;
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly vista = signal<Vista>('activas');
  protected readonly lista = computed(() => (this.vista() === 'activas' ? this.pacientes.activas() : this.pacientes.archivadas()));
  protected readonly resumen = resumenEdadSexo;

  constructor() {
    addIcons({ addOutline, lockClosedOutline });
  }

  async ngOnInit(): Promise<void> {
    if (!this.disponible) {
      this.cargando.set(false);
      return;
    }
    try {
      await this.pacientes.cargar();
    } catch {
      this.error.set(true);
    }
    this.cargando.set(false);
  }

  protected elegirVista(evento: Event): void {
    this.vista.set(((evento as CustomEvent<{ value?: string }>).detail.value ?? 'activas') as Vista);
  }
}
