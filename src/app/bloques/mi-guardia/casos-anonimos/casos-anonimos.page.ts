import { Component, OnInit, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Registro } from '../../../core/datos/datos-locales.service';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { CasoAnonimo, SECCIONES_FICHA, resumenEdadSexo, tiempoRelativo } from '../../../core/modelos/paciente';

/** Casos anónimos guardados al dar de alta (AMBO-250): sin identificador, cama ni fechas. */
@Component({
  selector: 'app-casos-anonimos',
  templateUrl: './casos-anonimos.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonNote,
    IonSpinner,
  ],
})
export class CasosAnonimosPage implements OnInit {
  private readonly pacientes = inject(PacientesService);
  protected readonly disponible = this.pacientes.disponible;
  protected readonly casos = signal<Registro<CasoAnonimo>[]>([]);
  protected readonly cargando = signal(true);
  protected readonly secciones = SECCIONES_FICHA;
  protected readonly resumen = resumenEdadSexo;
  protected readonly tiempo = tiempoRelativo;

  async ngOnInit(): Promise<void> {
    if (this.disponible) {
      try {
        this.casos.set(await this.pacientes.casosAnonimos());
      } catch {
        this.casos.set([]);
      }
    }
    this.cargando.set(false);
  }

  protected async borrar(id: string): Promise<void> {
    await this.pacientes.borrarCaso(id);
    this.casos.update((lista) => lista.filter((c) => c.id !== id));
  }
}
