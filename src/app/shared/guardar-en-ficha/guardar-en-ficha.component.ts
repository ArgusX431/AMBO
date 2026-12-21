import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { IonButton, IonItem, IonNote, IonSelect, IonSelectOption } from '@ionic/angular';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { BalanceGuardado, EscalaAplicada } from '../../core/modelos/paciente';

export type ContenidoFicha =
  | { tipo: 'escala'; datos: Omit<EscalaAplicada, 'id' | 'fecha'> }
  | { tipo: 'balance'; datos: Omit<BalanceGuardado, 'id' | 'fecha'> };

/**
 * Guarda una escala o un balance en la ficha de un paciente a cargo (AMBO-252).
 * Solo aparece en la app instalada, donde existe la base cifrada.
 */
@Component({
  selector: 'app-guardar-en-ficha',
  template: `
    @if (disponible) {
      <section class="guardar-en-ficha">
        @if (pacientes.activas().length) {
          <ion-item lines="none">
            <ion-select
              class="elegir-ficha"
              label="Guardar en la ficha de"
              interface="popover"
              placeholder="Elegí un paciente"
              [value]="elegida()"
              (ionChange)="elegir($event)"
            >
              @for (r of pacientes.activas(); track r.id) {
                <ion-select-option [value]="r.id">{{ r.datos.identificador }} · {{ r.datos.sector }} {{ r.datos.cama }}</ion-select-option>
              }
            </ion-select>
          </ion-item>
          <ion-button class="guardar-ficha" size="small" fill="outline" [disabled]="!elegida() || guardando()" (click)="guardar()">
            Guardar en la ficha
          </ion-button>
          @if (mensaje()) {
            <p class="mensaje-guardado" aria-live="polite"><ion-note>{{ mensaje() }}</ion-note></p>
          }
        } @else {
          <p class="sin-pacientes"><ion-note>Para guardarlo en una ficha, cargá el paciente en Mi guardia.</ion-note></p>
        }
      </section>
    }
  `,
  styles: `
    .guardar-en-ficha { margin: 12px 0; }
  `,
  imports: [IonItem, IonSelect, IonSelectOption, IonButton, IonNote],
})
export class GuardarEnFichaComponent implements OnInit {
  protected readonly pacientes = inject(PacientesService);
  protected readonly disponible = this.pacientes.disponible;

  readonly contenido = input.required<ContenidoFicha>();

  protected readonly elegida = signal<string | null>(null);
  protected readonly guardando = signal(false);
  protected readonly mensaje = signal('');
  private readonly nombreElegida = computed(() => this.pacientes.activas().find((r) => r.id === this.elegida())?.datos.identificador ?? '');

  async ngOnInit(): Promise<void> {
    if (!this.disponible) return;
    try {
      await this.pacientes.cargar();
    } catch {
      this.mensaje.set('No se pudieron leer las fichas.');
    }
  }

  protected elegir(evento: Event): void {
    this.elegida.set(String((evento as CustomEvent<{ value?: string }>).detail.value ?? '') || null);
    this.mensaje.set('');
  }

  protected async guardar(): Promise<void> {
    const id = this.elegida();
    if (!id || this.guardando()) return;
    this.guardando.set(true);
    const c = this.contenido();
    try {
      const r = c.tipo === 'escala' ? await this.pacientes.agregarEscala(id, c.datos) : await this.pacientes.agregarBalance(id, c.datos);
      this.mensaje.set(r.ok ? `Guardado en la ficha de ${this.nombreElegida()}.` : r.problemas.join(' '));
    } catch {
      this.mensaje.set('No se pudo guardar. Probá de nuevo.');
    }
    this.guardando.set(false);
  }
}
