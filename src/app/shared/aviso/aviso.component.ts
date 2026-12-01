import { Component, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircleOutline, informationCircleOutline, warningOutline } from 'ionicons/icons';
import { AvisoFicha } from '../../core/modelos/ficha.model';

type NivelAviso = AvisoFicha['nivel'];

const ESTILOS: Record<NivelAviso, { etiqueta: string; icono: string }> = {
  critico: { etiqueta: 'Crítico', icono: 'alert-circle-outline' },
  precaucion: { etiqueta: 'Precaución', icono: 'warning-outline' },
  info: { etiqueta: 'Información', icono: 'information-circle-outline' },
};

/**
 * Recuadro destacado para advertencias.
 * Uso: <app-aviso nivel="critico">Nunca en bolo.</app-aviso>
 */
@Component({
  selector: 'app-aviso',
  templateUrl: './aviso.component.html',
  styleUrls: ['./aviso.component.scss'],
  imports: [IonIcon],
})
export class AvisoComponent {
  readonly nivel = input.required<NivelAviso>();

  protected readonly etiqueta = computed(() => ESTILOS[this.nivel()].etiqueta);
  protected readonly icono = computed(() => ESTILOS[this.nivel()].icono);
  /** Los críticos se anuncian enseguida en el lector de pantalla; el resto, como nota. */
  protected readonly rol = computed(() => (this.nivel() === 'critico' ? 'alert' : 'note'));

  constructor() {
    addIcons({ alertCircleOutline, warningOutline, informationCircleOutline });
  }
}
