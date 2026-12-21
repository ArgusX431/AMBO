import { Component, inject } from '@angular/core';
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
  IonListHeader,
  IonMenuButton,
  IonNote,
  IonRouterLink,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { documentTextOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { AjustesGuardiaService, PLAZOS_BORRADO } from '../../core/servicios/ajustes-guardia.service';
import { EtiquetasService } from '../../core/servicios/etiquetas.service';
import { PacientesService } from '../../core/servicios/pacientes.service';

/** Documento legal que se lista en esta pantalla. */
interface EnlaceLegal {
  id: string;
  titulo: string;
  icono: string;
}

/** Bloque 14: cuenta y privacidad. Documentos legales y ajustes de los datos guardados en el teléfono. */
@Component({
  selector: 'app-cuenta',
  templateUrl: './cuenta.page.html',
  styleUrls: ['./cuenta.page.scss'],
  imports: [
    RouterLink, IonRouterLink, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonList, IonListHeader, IonItem, IonIcon, IonLabel, IonSelect, IonSelectOption, IonNote, IonButton,
  ],
})
export class CuentaPage {
  protected readonly ajustesGuardia = inject(AjustesGuardiaService);
  protected readonly etiquetas = inject(EtiquetasService);
  private readonly pacientes = inject(PacientesService);
  /** El select usa texto: "nunca" representa null. */
  protected readonly plazos = PLAZOS_BORRADO.map((p) => ({ valor: p.dias === null ? 'nunca' : String(p.dias), texto: p.texto }));
  protected readonly documentos: EnlaceLegal[] = [
    { id: 'terminos', titulo: 'Términos de uso y aviso legal', icono: 'document-text-outline' },
    { id: 'privacidad', titulo: 'Política de privacidad', icono: 'shield-checkmark-outline' },
  ];

  constructor() {
    addIcons({ shieldCheckmarkOutline, documentTextOutline });
  }

  protected plazoActual(): string {
    const dias = this.ajustesGuardia.diasBorrado();
    return dias === null ? 'nunca' : String(dias);
  }

  /** Plazo para borrar las fichas archivadas de Mi guardia (AMBO-251). */
  protected cambiarPlazo(evento: Event): void {
    const v = String((evento as CustomEvent<{ value?: string }>).detail.value ?? '');
    this.ajustesGuardia.cambiarDiasBorrado(v === 'nunca' ? null : Number(v));
  }

  /** Borra una etiqueta propia (AMBO-262) y la saca de las fichas. */
  protected async borrarEtiqueta(nombre: string): Promise<void> {
    this.etiquetas.borrar(nombre);
    if (this.pacientes.disponible) {
      try {
        await this.pacientes.quitarEtiquetaDeTodas(nombre);
      } catch {
        // Si la base falla, la etiqueta queda en las fichas pero ya no se ofrece.
      }
    }
  }
}
