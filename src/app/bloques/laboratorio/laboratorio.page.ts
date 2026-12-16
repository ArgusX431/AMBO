import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonMenuButton, IonRouterLink, IonTitle, IonToolbar } from '@ionic/angular';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

/** Bloque 5 (Laboratorio y muestras): orden de extracción (AMBO-171) y sus tablas y listas de control (se arman desde los JSON). */
@Component({
  selector: 'app-laboratorio',
  templateUrl: './laboratorio.page.html',
  styleUrls: ['./laboratorio.page.scss'],
  imports: [RouterLink, IonRouterLink, IonList, IonItem, IonLabel, HerramientasModuloComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class LaboratorioPage {}
