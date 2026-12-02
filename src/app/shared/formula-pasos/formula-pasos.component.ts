import { Component, input } from '@angular/core';
import { ResultadoCalculo } from '../../core/modelos/calculo.model';

/**
 * Muestra el resultado de una calculadora con su fórmula y el paso a paso.
 * Uso: <app-formula-pasos [resultado]="r"></app-formula-pasos>
 * Lo usan todas las calculadoras, así el resultado siempre se puede verificar a mano.
 */
@Component({
  selector: 'app-formula-pasos',
  templateUrl: './formula-pasos.component.html',
  styleUrls: ['./formula-pasos.component.scss'],
})
export class FormulaPasosComponent {
  readonly resultado = input.required<ResultadoCalculo>();
}
