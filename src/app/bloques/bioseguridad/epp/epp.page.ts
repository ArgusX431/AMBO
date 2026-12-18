import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonRouterLink,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { DibujoEpp, IlustracionEppComponent } from './ilustracion-epp.component';

/** Un paso del EPP. `item` es el id del mismo paso en el paso a paso proc-epp (checklists.json). */
export interface PasoEpp {
  item: string;
  titulo: string;
  detalle: string;
  dibujo: DibujoEpp;
}

export type MomentoEpp = 'colocacion' | 'retiro';

/** Orden de colocación y de retiro del EPP (AMBO-224). Mismo orden que el paso a paso proc-epp. */
export const PASOS_EPP: Readonly<Record<MomentoEpp, readonly PasoEpp[]>> = {
  colocacion: [
    { item: 'epp-manos1', titulo: 'Higiene de manos', detalle: 'Antes de tocar el equipo.', dibujo: 'manos' },
    { item: 'epp-camisolin', titulo: 'Camisolín', detalle: 'Del cuello a las rodillas, atado atrás.', dibujo: 'camisolin' },
    { item: 'epp-barbijo', titulo: 'Barbijo o respirador', detalle: 'Ajustado a la nariz y debajo del mentón. Si es N95, prueba de ajuste.', dibujo: 'barbijo' },
    { item: 'epp-ocular', titulo: 'Antiparras o máscara', detalle: 'Que cubran bien los ojos.', dibujo: 'antiparras' },
    { item: 'epp-guantes', titulo: 'Guantes', detalle: 'Por encima del puño del camisolín.', dibujo: 'guantes' },
  ],
  retiro: [
    { item: 'epp-r-guantes', titulo: 'Guantes', detalle: 'Lo más contaminado primero: uno por fuera, el otro por dentro, sin tocar la piel.', dibujo: 'guantes' },
    { item: 'epp-r-manos1', titulo: 'Higiene de manos', detalle: 'Antes de seguir.', dibujo: 'manos' },
    { item: 'epp-r-ocular', titulo: 'Antiparras o máscara', detalle: 'Por las patillas o la banda de atrás.', dibujo: 'antiparras' },
    { item: 'epp-r-camisolin', titulo: 'Camisolín', detalle: 'Desatar y sacar hacia adelante, enrollando lo de afuera hacia adentro.', dibujo: 'camisolin' },
    { item: 'epp-r-manos2', titulo: 'Higiene de manos', detalle: 'Antes del barbijo.', dibujo: 'manos' },
    { item: 'epp-r-barbijo', titulo: 'Barbijo o respirador', detalle: 'Por los elásticos, sin tocar el frente. El N95, fuera de la habitación.', dibujo: 'barbijo' },
    { item: 'epp-r-manos3', titulo: 'Higiene de manos', detalle: 'Al terminar.', dibujo: 'manos' },
  ],
};

/** Qué agregar a las precauciones estándar según el aislamiento. */
export const EPP_POR_AISLAMIENTO: readonly { tipo: string; equipo: string; ficha: string }[] = [
  { tipo: 'Contacto', equipo: 'Camisolín y guantes al entrar', ficha: '/ficha/aislamientos/ais-contacto' },
  { tipo: 'Gotas', equipo: 'Barbijo quirúrgico', ficha: '/ficha/aislamientos/ais-gotas' },
  { tipo: 'Aéreo', equipo: 'Respirador N95 con prueba de ajuste', ficha: '/ficha/aislamientos/ais-aereo' },
  { tipo: 'Estándar', equipo: 'Según el riesgo de contacto con fluidos o salpicaduras', ficha: '/ficha/aislamientos/ais-estandar' },
];

/** Colocación y retiro del EPP por separado, paso a paso (AMBO-224). */
@Component({
  selector: 'app-epp',
  templateUrl: './epp.page.html',
  styleUrls: ['./epp.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonBackButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
    IlustracionEppComponent,
  ],
})
export class EppPage {
  protected readonly pasos = PASOS_EPP;
  protected readonly porAislamiento = EPP_POR_AISLAMIENTO;
  readonly momento = signal<MomentoEpp>('colocacion');

  elegir(valor: unknown): void {
    if (valor === 'colocacion' || valor === 'retiro') this.momento.set(valor);
  }
}
