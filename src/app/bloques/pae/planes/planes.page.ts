import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PaeService } from '../../../core/servicios/pae.service';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { tituloPae } from '../../../core/modelos/pae';

/** Mis PAE: lista y creación desde una ficha de Mi guardia o en blanco (AMBO-276). */
@Component({
  selector: 'app-planes',
  templateUrl: './planes.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class PlanesPage implements OnInit {
  protected readonly pae = inject(PaeService);
  protected readonly pacientes = inject(PacientesService);
  private readonly router = inject(Router);
  protected readonly disponible = this.pae.disponible;
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly ficha = signal<string>('');
  protected readonly titulo = tituloPae;

  async ngOnInit(): Promise<void> {
    if (this.disponible) {
      try {
        await Promise.all([this.pae.cargar(), this.pacientes.cargar()]);
      } catch {
        this.error.set(true);
      }
    }
    this.cargando.set(false);
  }

  protected elegirFicha(evento: Event): void {
    this.ficha.set(String((evento as CustomEvent<{ value?: string }>).detail.value ?? ''));
  }

  protected async nuevo(): Promise<void> {
    const id = await this.pae.crear(this.ficha() || null);
    await this.router.navigate(['/pae/plan', id]);
  }
}
