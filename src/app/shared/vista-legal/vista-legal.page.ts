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
import { DocumentoLegal } from '../../core/modelos/legal.model';
import { LegalService } from '../../core/servicios/legal.service';
import { formatearFecha } from '../../core/utilidades/formatear-fecha';

/** Pantalla de un documento legal. Ruta: /legal/:id */
@Component({
  selector: 'app-vista-legal',
  templateUrl: './vista-legal.page.html',
  styleUrls: ['./vista-legal.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class VistaLegalPage implements OnInit {
  private readonly legal = inject(LegalService);

  /** Llega desde la ruta. */
  readonly id = input.required<string>();

  protected readonly documento = signal<DocumentoLegal | undefined>(undefined);
  protected readonly cargando = signal(true);
  protected readonly formatearFecha = formatearFecha;

  ngOnInit(): void {
    this.legal.obtenerDocumento(this.id()).subscribe({
      next: (doc) => {
        this.documento.set(doc);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
