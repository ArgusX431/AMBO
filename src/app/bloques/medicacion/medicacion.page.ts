import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, IonItem, IonLabel, IonList, IonRouterLink } from '@ionic/angular';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

@Component({
  selector: 'app-medicacion',
  templateUrl: './medicacion.page.html',
  styleUrls: ['./medicacion.page.scss'],
  imports: [RouterLink, IonRouterLink, IonList, IonItem, IonLabel, ListaFichasComponent, HerramientasModuloComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class MedicacionPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
