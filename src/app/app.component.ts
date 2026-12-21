import { Component, DestroyRef, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonContent, IonList, IonListHeader, IonNote,
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterOutlet, IonRouterLink, IonSegment,
  IonSegmentButton, IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  calculatorOutline, medkitOutline, clipboardOutline, bandageOutline, flaskOutline,
  bodyOutline, heartOutline, pulseOutline, shieldCheckmarkOutline, timeOutline,
  documentTextOutline, schoolOutline, libraryOutline, lockClosedOutline,
  sunnyOutline, moonOutline, contrastOutline, searchOutline, starOutline, alertCircleOutline,
} from 'ionicons/icons';
import { MODULOS } from './core/modelos/modulos';
import { Tema, TemaService } from './core/servicios/tema.service';
import { LetraService, TamanoLetra } from './core/servicios/letra.service';
import { AvisoInicialService } from './core/servicios/aviso-inicial.service';
import { AvisoInicialComponent } from './shared/aviso-inicial/aviso-inicial.component';
import { BaseLocalService } from './core/datos/base-local.service';
import { BloqueoService } from './core/servicios/bloqueo.service';
import { PantallaBloqueoComponent } from './shared/pantalla-bloqueo/pantalla-bloqueo.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink, RouterLinkActive, IonApp, IonSplitPane, IonMenu, IonContent, IonList,
    IonListHeader, IonNote, IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterLink, IonRouterOutlet,
    IonSegment, IonSegmentButton, IonText, AvisoInicialComponent, PantallaBloqueoComponent,
  ],
})
export class AppComponent {
  /** Se crea al abrir la app y aplica el tema guardado. */
  protected readonly temas = inject(TemaService);
  /** Aplica el tamaño de letra guardado. */
  protected readonly letra = inject(LetraService);
  /** Aviso de primer uso: hasta que se acepta, tapa la app. */
  protected readonly aviso = inject(AvisoInicialService);

  /** Base local cifrada: se crea en el primer inicio (AMBO-26). En el navegador no hace nada. */
  private readonly base = inject(BaseLocalService);

  /** PIN y bloqueo por inactividad (AMBO-106 y 108). */
  protected readonly bloqueo = inject(BloqueoService);

  protected readonly appPages = MODULOS.map((m) => ({ title: m.titulo, url: `/${m.id}`, icon: m.icono }));

  constructor() {
    addIcons({
      calculatorOutline, medkitOutline, clipboardOutline, bandageOutline, flaskOutline,
      bodyOutline, heartOutline, pulseOutline, shieldCheckmarkOutline, timeOutline,
      documentTextOutline, schoolOutline, libraryOutline, lockClosedOutline,
      sunnyOutline, moonOutline, contrastOutline, searchOutline, starOutline, alertCircleOutline,
    });
    this.base.abrir().catch((error) => console.error('No se pudo abrir la base local', error));
    this.bloqueo.iniciarVigilancia(inject(DestroyRef));
  }

  protected cambiarLetra(evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: string | number }>).detail.value;
    if (valor === 'normal' || valor === 'grande' || valor === 'muy-grande') {
      this.letra.cambiar(valor as TamanoLetra);
    }
  }

  protected cambiarTema(evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: string | number }>).detail.value;
    if (valor === 'claro' || valor === 'noche' || valor === 'automatico') {
      this.temas.cambiar(valor as Tema);
    }
  }
}