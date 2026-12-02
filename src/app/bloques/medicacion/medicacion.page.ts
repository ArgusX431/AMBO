import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton } from '@ionic/angular';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

@Component({
  selector: 'app-medicacion',
  templateUrl: './medicacion.page.html',
  styleUrls: ['./medicacion.page.scss'],
  imports: [ListaFichasComponent, HerramientasModuloComponent, IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class MedicacionPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
