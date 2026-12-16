import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonMenuButton, IonRouterLink, IonTitle, IonToolbar } from '@ionic/angular';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';

/** Bloque 5 (Laboratorio y muestras): orden de extracción (AMBO-171), sus tablas y listas de control y las fichas de toma de muestras (AMBO-172). */
@Component({
  selector: 'app-laboratorio',
  templateUrl: './laboratorio.page.html',
  styleUrls: ['./laboratorio.page.scss'],
  imports: [RouterLink, IonRouterLink, IonList, IonItem, IonLabel, HerramientasModuloComponent, ListaFichasComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class LaboratorioPage {}
