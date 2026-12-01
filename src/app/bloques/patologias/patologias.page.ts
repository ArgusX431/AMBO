import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton } from '@ionic/angular';

@Component({
  selector: 'app-patologias',
  templateUrl: './patologias.page.html',
  styleUrls: ['./patologias.page.scss'],
  imports: [IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class PatologiasPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
