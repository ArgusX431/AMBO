import { Component, computed, inject, input, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTextarea,
} from '@ionic/angular';
import { MODIFICADORES_ALCANCE, MODIFICADORES_TIPO, ProblemaOmaha, diagnosticoDesdeOmaha, lineas } from '../../../core/modelos/omaha';
import { TipoDiagnostico, enunciado, problemasDeDiagnostico } from '../../../core/modelos/lenguaje-enfermero.model';

/**
 * Arma un enunciado con formato de diagnóstico enfermero (r/c y m/p; real, riesgo o promoción)
 * a partir de un problema Omaha. El título se escribe con palabras propias: no usa etiquetas NANDA.
 */
@Component({
  selector: 'app-armar-enunciado',
  template: `
    <div class="armar-enunciado">
      <p class="encabezado">
        <ion-note>Problema Omaha: <strong>{{ problema().nombre }}</strong> ({{ dominioNombre() }}) · {{ alcanceNombre() }}</ion-note>
      </p>
      <ion-segment [value]="tipo()" (ionChange)="elegirTipo($event)" aria-label="Modificador">
        @for (m of tipos; track m.id) {
          <ion-segment-button [value]="m.id" [attr.data-tipo]="m.id" class="tipo"><ion-label>{{ m.nombre }}</ion-label></ion-segment-button>
        }
      </ion-segment>
      <ion-list lines="full">
        <ion-item>
          <ion-select label="Alcance" interface="popover" [value]="alcance()" (ionChange)="elegirAlcance($event)">
            @for (a of alcances; track a.id) {
              <ion-select-option [value]="a.id">{{ a.nombre }}</ion-select-option>
            }
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-input
            class="titulo"
            label="Problema, con tus palabras"
            labelPlacement="stacked"
            [placeholder]="problema().nombre"
            [value]="titulo()"
            (ionInput)="titulo.set(valor($event))"
          ></ion-input>
        </ion-item>
        <ion-item>
          <ion-textarea
            class="rc"
            [label]="tipo() === 'riesgo' ? 'Factores de riesgo (r/c), uno por línea' : 'Relacionado con (r/c), uno por línea'"
            labelPlacement="stacked"
            [autoGrow]="true"
            [value]="rc()"
            (ionInput)="rc.set(valor($event))"
          ></ion-textarea>
        </ion-item>
        @if (tipo() !== 'riesgo') {
          <ion-item>
            <ion-textarea
              class="mp"
              label="Manifestado por (m/p), uno por línea"
              labelPlacement="stacked"
              [autoGrow]="true"
              [value]="mp()"
              (ionInput)="mp.set(valor($event))"
            ></ion-textarea>
          </ion-item>
        }
      </ion-list>

      <h3>Enunciado</h3>
      <p class="enunciado" aria-live="polite">{{ texto() }}</p>
      @for (p of problemas(); track p) {
        <p class="aviso-forma"><ion-text color="warning">{{ p }}</ion-text></p>
      }
      <ion-button size="small" fill="outline" class="copiar" [disabled]="problemas().length > 0" (click)="copiar()">
        {{ copiado() ? 'Copiado' : 'Copiar enunciado' }}
      </ion-button>
      <p><ion-note>Sistema: Omaha, con formato de enunciado enfermero. No reemplaza las etiquetas oficiales de NANDA-I.</ion-note></p>
    </div>
  `,
  styles: `
    .armar-enunciado { padding: 8px 16px 16px; background: var(--ion-color-light); border-radius: 8px; margin: 0 8px 8px; }
    .enunciado { font-size: 1.05rem; font-weight: 600; }
  `,
  imports: [IonSegment, IonSegmentButton, IonLabel, IonList, IonItem, IonSelect, IonSelectOption, IonInput, IonTextarea, IonButton, IonNote, IonText],
})
export class ArmarEnunciadoComponent {
  private readonly ventana = inject(DOCUMENT).defaultView;

  readonly problema = input.required<ProblemaOmaha>();
  readonly dominioNombre = input.required<string>();

  protected readonly tipos = MODIFICADORES_TIPO;
  protected readonly alcances = MODIFICADORES_ALCANCE;
  protected readonly tipo = signal<TipoDiagnostico>('real');
  protected readonly alcance = signal<string>('individual');
  protected readonly titulo = signal('');
  protected readonly rc = signal('');
  protected readonly mp = signal('');
  protected readonly copiado = signal(false);

  protected readonly alcanceNombre = computed(() => this.alcances.find((a) => a.id === this.alcance())?.nombre ?? '');
  protected readonly diagnostico = computed(() =>
    diagnosticoDesdeOmaha(this.problema(), this.dominioNombre(), this.tipo(), this.titulo(), lineas(this.rc()), lineas(this.mp())),
  );
  protected readonly texto = computed(() => enunciado(this.diagnostico()));
  protected readonly problemas = computed(() => problemasDeDiagnostico(this.diagnostico()));

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected elegirTipo(evento: Event): void {
    this.tipo.set(((evento as CustomEvent<{ value?: string }>).detail.value ?? 'real') as TipoDiagnostico);
    this.copiado.set(false);
  }

  protected elegirAlcance(evento: Event): void {
    this.alcance.set(String((evento as CustomEvent<{ value?: string }>).detail.value ?? 'individual'));
  }

  protected async copiar(): Promise<void> {
    try {
      await this.ventana?.navigator.clipboard.writeText(this.texto());
      this.copiado.set(true);
    } catch {
      this.copiado.set(false);
    }
  }
}
