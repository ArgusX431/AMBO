import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { fileTrayStackedOutline } from 'ionicons/icons';
import { Bandeja } from '../../core/modelos/bandeja.model';
import { BandejasService } from '../../core/servicios/bandejas.service';
import { HerramientasModuloComponent } from '../../shared/herramientas-modulo/herramientas-modulo.component';

/** Bloque 4: bandejas dibujadas (AMBO-77) y tablas y listas del bloque. */
@Component({
  selector: 'app-procedimientos',
  templateUrl: './procedimientos.page.html',
  styleUrls: ['./procedimientos.page.scss'],
  imports: [
    HerramientasModuloComponent, RouterLink, IonRouterLink, IonButtons, IonMenuButton, IonContent, IonHeader,
    IonTitle, IonToolbar, IonList, IonListHeader, IonItem, IonIcon, IonLabel, IonBadge,
  ],
})
export class ProcedimientosPage implements OnInit {
  private readonly servicio = inject(BandejasService);
  protected readonly bandejas = signal<Bandeja[]>([]);

  constructor() {
    addIcons({ fileTrayStackedOutline });
  }

  ngOnInit(): void {
    this.servicio.obtenerBandejas().subscribe({ next: (lista) => this.bandejas.set(lista), error: () => this.bandejas.set([]) });
  }
}
