import { Component, OnInit, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Escala } from '../../core/modelos/escala.model';
import { EscalasService } from '../../core/servicios/escalas.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';
import { EscalaComponent } from '../escala/escala.component';

/** Pantalla de una escala. Ruta: /escala/:id */
@Component({
  selector: 'app-vista-escala',
  templateUrl: './vista-escala.page.html',
  styleUrls: ['./vista-escala.page.scss'],
  imports: [EscalaComponent, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaEscalaPage implements OnInit {
  private readonly escalas = inject(EscalasService);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();

  protected readonly escala = signal<Escala | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly formatearFecha = formatearFecha;

  ngOnInit(): void {
    this.escalas.obtenerEscala(this.id()).subscribe({
      next: (escala) => {
        this.escala.set(escala);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
