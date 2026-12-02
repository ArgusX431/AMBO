import { Component } from '@angular/core';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

/** Bloque 5 (Laboratorio y muestras): por ahora, sus tablas y listas de control (se arman desde los JSON). */
@Component({
  selector: 'app-laboratorio',
  templateUrl: './laboratorio.page.html',
  styleUrls: ['./laboratorio.page.scss'],
  imports: [HerramientasModuloComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class LaboratorioPage {}
