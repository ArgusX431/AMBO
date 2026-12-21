import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { leerNumero } from '../../../core/utilidades/numeros';
import {
  AVISOS_GASOMETRIA,
  FUENTE_MSD,
  Interpretacion,
  ParametroGas,
  URL_MSD,
  VALORES_GASOMETRIA,
  interpretarGasometria,
  problemasDeGasometria,
} from '../../../core/calculos/gasometria';

/** Gasometría arterial: valores de referencia (AMBO-174) e interpretación paso a paso (AMBO-175). */
@Component({
  selector: 'app-gasometria',
  templateUrl: './gasometria.page.html',
  styleUrls: ['./gasometria.page.scss'],
  imports: [RouterLink, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton, IonNote, IonText],
})
export class GasometriaPage {
  protected readonly valores = VALORES_GASOMETRIA;
  protected readonly avisos = AVISOS_GASOMETRIA;
  protected readonly fuenteMsd = FUENTE_MSD;
  protected readonly urlMsd = URL_MSD;
  protected readonly textos = signal<Record<ParametroGas, string>>({ ph: '', paco2: '', hco3: '', pao2: '', eb: '' });
  protected readonly errores = signal<string[]>([]);
  protected readonly resultado = signal<Interpretacion | null>(null);

  protected escribir(id: ParametroGas, evento: Event): void {
    const v = String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
    this.textos.update((t) => ({ ...t, [id]: v }));
    this.resultado.set(null);
  }

  protected rango(min: number, max: number): string {
    const f = (x: number) => (x > 0 && min < 0 ? '+' : '') + String(x).replace('.', ',');
    return `${f(min)} a ${f(max)}`;
  }

  protected interpretar(): void {
    const t = this.textos();
    const leer = (x: string) => (x.trim() === '' ? null : (leerNumero(x.replace('−', '-')) ?? Number.NaN));
    const g = { ph: leer(t.ph), paco2: leer(t.paco2), hco3: leer(t.hco3), pao2: leer(t.pao2), eb: leer(t.eb) };
    const noNumeros = Object.entries(g).filter(([, v]) => Number.isNaN(v)).map(([k]) => k);
    const problemas = noNumeros.length
      ? ['Escribí solo números, con coma o punto para los decimales.']
      : problemasDeGasometria(g);
    this.errores.set(problemas);
    if (problemas.length) {
      this.resultado.set(null);
      return;
    }
    this.resultado.set(interpretarGasometria({ ph: g.ph!, paco2: g.paco2!, hco3: g.hco3!, pao2: g.pao2, eb: g.eb }));
  }
}
