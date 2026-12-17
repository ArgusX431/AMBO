import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonRouterLink, IonTitle, IonToolbar } from '@ionic/angular';
import { ListaFichasComponent } from '../../../shared/lista-fichas/lista-fichas.component';

/** Heridas (AMBO-165): tipos, cicatrización, lecho, infección, prevención y herida quirúrgica (assets/contenido/heridas.json). */
@Component({
  selector: 'app-heridas',
  templateUrl: './heridas.page.html',
  imports: [ListaFichasComponent, RouterLink, IonRouterLink, IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonItem, IonLabel],
})
export class HeridasPage {}
