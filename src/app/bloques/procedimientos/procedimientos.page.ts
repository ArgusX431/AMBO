import { Component } from '@angular/core';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

/** Bloque 4 (Procedimientos y bandejas): por ahora, sus tablas y listas de control (se arman desde los JSON). */
@Component({
  selector: 'app-procedimientos',
  templateUrl: './procedimientos.page.html',
  styleUrls: ['./procedimientos.page.scss'],
  imports: [HerramientasModuloComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class ProcedimientosPage {}
