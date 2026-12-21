import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { ContenidoService } from '../../../core/servicios/contenido.service';
import { PaeService } from '../../../core/servicios/pae.service';

/** Arma un PAE de práctica con un caso ficticio y abre el constructor (AMBO-308). Ruta: /pae/desde-caso/:casoId */
@Component({
  selector: 'app-desde-caso',
  template: `
    <ion-header [translucent]="true">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/estudio/casos" text="" aria-label="Volver"></ion-back-button></ion-buttons>
        <ion-title>Practicar el PAE</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (mensaje()) {
        <p id="mensaje-caso">{{ mensaje() }}</p>
      } @else {
        <div class="ion-text-center"><ion-spinner aria-label="Preparando el PAE"></ion-spinner></div>
      }
    </ion-content>
  `,
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSpinner],
})
export class DesdeCasoPage implements OnInit {
  private readonly contenido = inject(ContenidoService);
  private readonly pae = inject(PaeService);
  private readonly router = inject(Router);
  private readonly casoId = inject(ActivatedRoute).snapshot.paramMap.get('casoId') ?? '';
  protected readonly mensaje = signal('');

  async ngOnInit(): Promise<void> {
    if (!this.pae.disponible) {
      this.mensaje.set('Los PAE se guardan en el teléfono. Abrí Ambo desde la app instalada para practicar con este caso.');
      return;
    }
    try {
      const paquete = await firstValueFrom(this.contenido.cargarPaquete('casos'));
      const caso = paquete.fichas.find((f) => f.id === this.casoId);
      if (!caso) {
        this.mensaje.set('No encontramos ese caso.');
        return;
      }
      const id = await this.pae.crearDesdeCaso(caso);
      await this.router.navigate(['/pae/plan', id], { replaceUrl: true });
    } catch {
      this.mensaje.set('No se pudo preparar el PAE. Probá de nuevo.');
    }
  }
}
