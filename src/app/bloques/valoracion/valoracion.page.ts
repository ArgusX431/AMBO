import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonRouterLink,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Escala } from '../../core/modelos/escala.model';
import { EscalasService } from '../../core/servicios/escalas.service';
import { ListaFichasComponent } from '../../shared/lista-fichas/lista-fichas.component';

/** Bloque 3: lista de escalas (cada una se arma desde assets/escalas/escalas.json). */
@Component({
  selector: 'app-valoracion',
  templateUrl: './valoracion.page.html',
  styleUrls: ['./valoracion.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonSpinner,
    ListaFichasComponent,
  ],
})
export class ValoracionPage implements OnInit {
  private readonly servicio = inject(EscalasService);

  protected readonly escalas = signal<Escala[]>([]);
  protected readonly cargando = signal(true);

  ngOnInit(): void {
    this.servicio.obtenerEscalas().subscribe({
      next: (escalas) => {
        this.escalas.set(escalas.filter((e) => e.modulo === 'valoracion'));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
