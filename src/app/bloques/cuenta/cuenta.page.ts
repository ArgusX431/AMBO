import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonNote,
  IonRouterLink,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { documentTextOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { AjustesGuardiaService, PLAZOS_BORRADO } from '../../core/servicios/ajustes-guardia.service';
import { EtiquetasService } from '../../core/servicios/etiquetas.service';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { CopiaSeguridadService } from '../../core/servicios/copia-seguridad.service';
import { BloqueoService, MINUTOS_BLOQUEO } from '../../core/servicios/bloqueo.service';
import { ContrasenaIncorrectaError, problemasDeContrasena } from '../../core/utilidades/copia-cifrada';

/** Documento legal que se lista en esta pantalla. */
interface EnlaceLegal {
  id: string;
  titulo: string;
  icono: string;
}

/** Bloque 14: cuenta y privacidad. Documentos legales y ajustes de los datos guardados en el teléfono. */
@Component({
  selector: 'app-cuenta',
  templateUrl: './cuenta.page.html',
  styleUrls: ['./cuenta.page.scss'],
  imports: [
    RouterLink, IonRouterLink, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
    IonList, IonListHeader, IonItem, IonIcon, IonLabel, IonSelect, IonSelectOption, IonNote, IonButton, IonInput, IonText,
  ],
})
export class CuentaPage {
  protected readonly ajustesGuardia = inject(AjustesGuardiaService);
  protected readonly etiquetas = inject(EtiquetasService);
  private readonly pacientes = inject(PacientesService);
  protected readonly copia = inject(CopiaSeguridadService);
  protected readonly bloqueo = inject(BloqueoService);
  protected readonly minutosBloqueo = MINUTOS_BLOQUEO;

  // PIN (AMBO-106 y 108)
  protected readonly pinNuevo = signal('');
  protected readonly pinRepetido = signal('');
  protected readonly pinActual = signal('');
  protected readonly mensajesPin = signal<string[]>([]);

  // Copia cifrada (AMBO-286 y 287)
  protected readonly contrasena = signal('');
  protected readonly repetida = signal('');
  protected readonly archivoCopia = signal<{ nombre: string; texto: string } | null>(null);
  protected readonly contrasenaImportar = signal('');
  protected readonly confirmarImportar = signal(false);
  protected readonly mensajesCopia = signal<string[]>([]);
  protected readonly trabajando = signal(false);
  // Borrar todo (AMBO-285): dos pasos y escribir BORRAR.
  protected readonly pasoBorrado = signal<0 | 1>(0);
  protected readonly palabraBorrado = signal('');
  protected readonly mensajeBorrado = signal('');
  /** El select usa texto: "nunca" representa null. */
  protected readonly plazos = PLAZOS_BORRADO.map((p) => ({ valor: p.dias === null ? 'nunca' : String(p.dias), texto: p.texto }));
  protected readonly documentos: EnlaceLegal[] = [
    { id: 'terminos', titulo: 'Términos de uso y aviso legal', icono: 'document-text-outline' },
    { id: 'privacidad', titulo: 'Política de privacidad', icono: 'shield-checkmark-outline' },
  ];

  constructor() {
    addIcons({ shieldCheckmarkOutline, documentTextOutline });
  }

  protected plazoActual(): string {
    const dias = this.ajustesGuardia.diasBorrado();
    return dias === null ? 'nunca' : String(dias);
  }

  /** Plazo para borrar las fichas archivadas de Mi guardia (AMBO-251). */
  protected cambiarPlazo(evento: Event): void {
    const v = String((evento as CustomEvent<{ value?: string }>).detail.value ?? '');
    this.ajustesGuardia.cambiarDiasBorrado(v === 'nunca' ? null : Number(v));
  }

  /** Borra una etiqueta propia (AMBO-262) y la saca de las fichas. */
  protected async borrarEtiqueta(nombre: string): Promise<void> {
    this.etiquetas.borrar(nombre);
    if (this.pacientes.disponible) {
      try {
        await this.pacientes.quitarEtiquetaDeTodas(nombre);
      } catch {
        // Si la base falla, la etiqueta queda en las fichas pero ya no se ofrece.
      }
    }
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected async exportarCopia(): Promise<void> {
    const problemas = problemasDeContrasena(this.contrasena(), this.repetida());
    if (problemas.length) {
      this.mensajesCopia.set(problemas);
      return;
    }
    this.trabajando.set(true);
    try {
      const r = await this.copia.exportar(this.contrasena());
      this.mensajesCopia.set([r === 'cancelado' ? 'No se guardó la copia.' : 'Copia cifrada lista. Guardala junto con la contraseña: sin ella no se puede abrir.']);
      this.contrasena.set('');
      this.repetida.set('');
    } catch {
      this.mensajesCopia.set(['No se pudo armar la copia. Probá de nuevo.']);
    }
    this.trabajando.set(false);
  }

  protected async elegirArchivo(evento: Event): Promise<void> {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    this.confirmarImportar.set(false);
    if (!archivo) return this.archivoCopia.set(null);
    this.archivoCopia.set({ nombre: archivo.name, texto: await archivo.text() });
  }

  /** Primer toque avisa que reemplaza todo; el segundo restaura. */
  protected async importarCopia(): Promise<void> {
    const archivo = this.archivoCopia();
    if (!archivo || !this.contrasenaImportar()) return;
    if (!this.confirmarImportar()) {
      this.confirmarImportar.set(true);
      return;
    }
    this.trabajando.set(true);
    try {
      const n = await this.copia.importar(archivo.texto, this.contrasenaImportar());
      this.mensajesCopia.set([`Copia restaurada: ${n} registros. La app se va a recargar.`]);
      this.copia.recargarApp();
    } catch (e) {
      this.mensajesCopia.set([e instanceof ContrasenaIncorrectaError || e instanceof Error ? e.message : 'No se pudo restaurar la copia.']);
    }
    this.confirmarImportar.set(false);
    this.trabajando.set(false);
  }

  protected async borrarTodo(): Promise<void> {
    if (this.pasoBorrado() === 0) {
      this.pasoBorrado.set(1);
      return;
    }
    if (this.palabraBorrado().trim().toUpperCase() !== 'BORRAR') {
      this.mensajeBorrado.set('Escribí BORRAR para confirmar.');
      return;
    }
    await this.copia.borrarTodo();
    this.mensajeBorrado.set('Se borraron todos los datos de Ambo en este teléfono.');
    this.pasoBorrado.set(0);
    this.palabraBorrado.set('');
    this.copia.recargarApp();
  }

  protected cancelarBorrado(): void {
    this.pasoBorrado.set(0);
    this.palabraBorrado.set('');
    this.mensajeBorrado.set('');
  }

  protected async activarPin(): Promise<void> {
    const problemas = await this.bloqueo.activar(this.pinNuevo(), this.pinRepetido());
    this.mensajesPin.set(problemas.length ? problemas : ['PIN activado. Ambo te lo va a pedir al abrirla y después de un rato sin usarla.']);
    if (!problemas.length) {
      this.pinNuevo.set('');
      this.pinRepetido.set('');
    }
  }

  protected async desactivarPin(): Promise<void> {
    const ok = await this.bloqueo.desactivar(this.pinActual());
    this.mensajesPin.set([ok ? 'PIN desactivado.' : 'El PIN no es correcto.']);
    this.pinActual.set('');
  }

  protected cambiarMinutos(evento: Event): void {
    this.bloqueo.cambiarMinutos(Number(this.valor(evento)));
  }
}
