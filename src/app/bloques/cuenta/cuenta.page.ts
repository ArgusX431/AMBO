import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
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
    IonList, IonListHeader, IonItem, IonIcon, IonLabel, IonSelect, IonSelectOption, IonNote,
  ],
})
export class CuentaPage {
  protected readonly ajustesGuardia = inject(AjustesGuardiaService);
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
}
