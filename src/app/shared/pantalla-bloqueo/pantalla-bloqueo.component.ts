import { AfterViewInit, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { BloqueoService, SEGUNDOS_DE_ESPERA } from '../../core/servicios/bloqueo.service';

/** Pantalla de bloqueo con PIN (AMBO-106 y 108). Tapa toda la app hasta poner el PIN. */
@Component({
  selector: 'app-pantalla-bloqueo',
  template: `
    <div class="bloqueo" role="dialog" aria-modal="true" aria-labelledby="titulo-bloqueo">
      <form class="caja" (submit)="$event.preventDefault(); entrar()">
        <h1 id="titulo-bloqueo">Ambo está bloqueada</h1>
        <p>Poné tu PIN para seguir.</p>
        <label for="pin-bloqueo">PIN</label>
        <input
          #campo
          id="pin-bloqueo"
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="6"
          [value]="pin()"
          (input)="pin.set($any($event.target).value)"
        />
        <button type="submit" id="entrar-bloqueo" [disabled]="pin().length < 4 || probando()">Entrar</button>
        @if (mensaje()) {
          <p class="mensaje" role="alert">{{ mensaje() }}</p>
        }
      </form>
    </div>
  `,
  styles: `
    .bloqueo {
      position: fixed;
      inset: 0;
      z-index: 30000;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--ion-background-color, #fff);
      color: var(--ion-text-color, #000);
      padding: 24px;
    }
    .caja { width: 100%; max-width: 320px; display: flex; flex-direction: column; gap: 10px; text-align: center; }
    h1 { font-size: 1.4rem; margin: 0; }
    input { font-size: 1.6rem; letter-spacing: 0.4em; text-align: center; padding: 10px; border-radius: 8px; border: 1px solid var(--ion-color-medium, #888); }
    button { font-size: 1.1rem; padding: 12px; border-radius: 8px; border: 0; background: var(--ion-color-primary, #3880ff); color: var(--ion-color-primary-contrast, #fff); }
    button:disabled { opacity: 0.5; }
    .mensaje { color: var(--ion-color-danger, #c00); }
  `,
})
export class PantallaBloqueoComponent implements AfterViewInit {
  private readonly bloqueo = inject(BloqueoService);
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');
  protected readonly pin = signal('');
  protected readonly mensaje = signal('');
  protected readonly probando = signal(false);

  ngAfterViewInit(): void {
    this.campo().nativeElement.focus();
  }

  protected async entrar(): Promise<void> {
    this.probando.set(true);
    const r = await this.bloqueo.desbloquear(this.pin());
    this.probando.set(false);
    this.pin.set('');
    if (r === 'incorrecto') this.mensaje.set('PIN incorrecto.');
    if (r === 'esperar') this.mensaje.set(`Demasiados intentos. Esperá ${SEGUNDOS_DE_ESPERA} segundos y probá de nuevo.`);
    if (r === 'ok') this.mensaje.set('');
  }
}
