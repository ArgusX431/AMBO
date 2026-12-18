import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

export interface PasoInmediato {
  titulo: string;
  detalle: string;
}

/** Qué hacer ya mismo tras un pinchazo, corte o salpicadura con sangre o fluidos (AMBO-228). */
export const PASOS_INMEDIATOS: readonly PasoInmediato[] = [
  { titulo: 'Pinchazo o corte: lavar con agua y jabón', detalle: 'Dejar correr el agua. No exprimir ni frotar la herida, ni usar lavandina u otros productos fuertes.' },
  { titulo: 'Salpicadura en piel, nariz o boca: enjuagar con agua', detalle: 'Abundante agua corriente.' },
  { titulo: 'Salpicadura en los ojos: irrigar', detalle: 'Con agua limpia o solución fisiológica. Si usás lentes de contacto, sacarlas.' },
  { titulo: 'Avisar enseguida', detalle: 'A tu jefe o jefa de servicio y al servicio de medicina laboral o de control de infecciones.' },
  { titulo: 'Consultar de urgencia, no esperar', detalle: 'Un médico evalúa el riesgo y decide si hace falta profilaxis. Cuanto antes, mejor: idealmente en las primeras horas.' },
  { titulo: 'Hacer la denuncia a la ART', detalle: 'Es un accidente de trabajo. Anotar qué pasó, con qué elemento, la hora y el paciente fuente (para que lo estudien, con su consentimiento).' },
];

/** Fichas para saber más (cortopunzante.json, AMBO-229). */
export const PARA_SABER_MAS: readonly { texto: string; ruta: string }[] = [
  { texto: 'Consulta urgente después de la exposición', ruta: '/ficha/cortopunzante/cp-consulta' },
  { texto: 'Denuncia a la ART', ruta: '/ficha/cortopunzante/cp-art' },
  { texto: 'Vacuna de hepatitis B', ruta: '/ficha/cortopunzante/cp-hepatitis-b' },
  { texto: 'Cómo prevenir pinchazos y cortes', ruta: '/ficha/cortopunzante/cp-prevencion' },
];

/** Pantalla de acceso rápido ante un accidente cortopunzante o exposición a fluidos (AMBO-228). */
@Component({
  selector: 'app-cortopunzante',
  templateUrl: './cortopunzante.page.html',
  styleUrls: ['./cortopunzante.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonTitle,
    IonToolbar,
  ],
})
export class CortopunzantePage {
  protected readonly pasos = PASOS_INMEDIATOS;
  protected readonly paraSaberMas = PARA_SABER_MAS;
}
