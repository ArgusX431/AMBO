import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton } from '@ionic/angular';

@Component({
  selector: 'app-mi-guardia',
  templateUrl: './mi-guardia.page.html',
  styleUrls: ['./mi-guardia.page.scss'],
  imports: [IonButtons, IonMenuButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class MiGuardiaPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
