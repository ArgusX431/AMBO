import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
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
  IonItem,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { armarPase, textoPase } from '../../../core/modelos/paciente';

/**
 * Pase de guardia ISBAR (AMBO-257) armado con la ficha y el registro de cada paciente a cargo.
 * Se copia o comparte sin identificador, salvo que se active la opción (AMBO-258).
 */
@Component({
  selector: 'app-pase',
  templateUrl: './pase.page.html',
  styleUrls: ['./pase.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonItem,
    IonToggle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonNote,
    IonSpinner,
  ],
})
export class PasePage implements OnInit {
  private readonly pacientes = inject(PacientesService);
  private readonly ventana = inject(DOCUMENT).defaultView;
  protected readonly disponible = this.pacientes.disponible;
  protected readonly cargando = signal(true);
  protected readonly incluirIdentificador = signal(false);
  protected readonly mensaje = signal('');

  protected readonly pases = computed(() =>
    this.pacientes.activas().map((r, i) => armarPase(r.datos, i + 1, this.incluirIdentificador())),
  );
  protected readonly texto = computed(() => textoPase(this.pases()));
  protected readonly puedeCompartir = typeof this.ventana?.navigator.share === 'function';

  async ngOnInit(): Promise<void> {
    if (this.disponible) {
      try {
        await this.pacientes.cargar();
      } catch {
        this.mensaje.set('No se pudieron leer las fichas.');
      }
    }
    this.cargando.set(false);
  }

  protected alternarIdentificador(evento: Event): void {
    this.incluirIdentificador.set(!!(evento as CustomEvent<{ checked?: boolean }>).detail.checked);
    this.mensaje.set('');
  }

  protected async copiar(): Promise<void> {
    try {
      await this.ventana?.navigator.clipboard.writeText(this.texto());
      this.mensaje.set('Pase copiado.');
    } catch {
      this.mensaje.set('No se pudo copiar. Seleccioná el texto a mano.');
    }
  }

  protected async compartir(): Promise<void> {
    try {
      await this.ventana?.navigator.share({ title: 'Pase de guardia', text: this.texto() });
    } catch {
      // El usuario canceló o el sistema no pudo compartir: no hace falta avisar.
    }
  }
}
