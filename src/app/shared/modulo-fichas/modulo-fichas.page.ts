import { Component, input } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { AvisoComponent } from '../aviso/aviso.component';
import { ListaFichasComponent } from '../lista-fichas/lista-fichas.component';

/**
 * Pantalla genérica de un módulo hecho con el motor de fichas (AMBO-199).
 * Se configura desde la ruta con `data`: titulo, paquete, volverA y, opcionales, categorias y aviso.
 * Así un módulo nuevo es un JSON más una línea en app.routes.ts.
 */
@Component({
  selector: 'app-modulo-fichas',
  templateUrl: './modulo-fichas.page.html',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, AvisoComponent, ListaFichasComponent],
})
export class ModuloFichasPage {
  /** Llegan desde `data` de la ruta (withComponentInputBinding). */
  readonly titulo = input.required<string>();
  readonly paquete = input.required<string>();
  readonly volverA = input<string>('/');
  readonly categorias = input<readonly string[]>([]);
  readonly aviso = input<string>('');
}
