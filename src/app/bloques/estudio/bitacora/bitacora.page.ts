import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { BitacoraService, ResultadoBitacora } from '../../../core/servicios/bitacora.service';
import { ArchivosService } from '../../../core/servicios/archivos.service';
import { ROTACIONES_ESTUDIO } from '../../../core/modelos/estudio';
import {
  ModoProcedimiento,
  PROCEDIMIENTOS_BITACORA,
  bloquesPdfBitacora,
  fechaLegible,
  hoy,
  nombreProcedimiento,
  textoHoras,
} from '../../../core/modelos/bitacora';
import { generarPdf } from '../../../core/utilidades/pdf';

type Vista = 'horas' | 'procedimientos' | 'resumen';

/** Bitácora de prácticas: horas por rotación, procedimientos y resumen en PDF (AMBO-301 a 303). */
@Component({
  selector: 'app-bitacora',
  templateUrl: './bitacora.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonNote,
    IonText,
    IonSpinner,
  ],
})
export class BitacoraPage implements OnInit {
  protected readonly bitacora = inject(BitacoraService);
  private readonly archivos = inject(ArchivosService);
  protected readonly disponible = this.bitacora.disponible;
  protected readonly rotaciones = ROTACIONES_ESTUDIO;
  protected readonly procedimientosLista = PROCEDIMIENTOS_BITACORA;
  protected readonly fecha = fechaLegible;
  protected readonly horasTexto = textoHoras;
  protected readonly nombre = nombreProcedimiento;

  protected readonly vista = signal<Vista>('horas');
  protected readonly cargando = signal(true);
  protected readonly errores = signal<string[]>([]);
  protected readonly mensaje = signal('');

  // Formulario de horas
  protected readonly fechaHoras = signal(hoy());
  protected readonly rotacionHoras = signal('');
  protected readonly cantidadHoras = signal('');
  protected readonly notaHoras = signal('');
  // Formulario de procedimiento
  protected readonly fechaProc = signal(hoy());
  protected readonly rotacionProc = signal('');
  protected readonly procedimiento = signal('');
  protected readonly otro = signal('');
  protected readonly modo = signal<ModoProcedimiento>('realizado');
  protected readonly notaProc = signal('');
  // Resumen
  protected readonly estudiante = signal('');

  protected readonly totalGeneral = computed(() => this.bitacora.totales().reduce((t, x) => t + x.horas, 0));

  async ngOnInit(): Promise<void> {
    if (this.disponible) {
      try {
        await this.bitacora.cargar();
      } catch {
        this.errores.set(['No se pudo leer la bitácora.']);
      }
    }
    this.cargando.set(false);
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected elegirVista(evento: Event): void {
    this.vista.set(this.valor(evento) as Vista);
    this.errores.set([]);
    this.mensaje.set('');
  }

  protected async agregarHoras(): Promise<void> {
    const r = await this.bitacora.agregarHoras({
      fecha: this.fechaHoras(),
      rotacion: this.rotacionHoras(),
      horas: Number(this.cantidadHoras().replace(',', '.')),
      nota: this.notaHoras(),
    });
    if (this.aplicar(r)) {
      this.cantidadHoras.set('');
      this.notaHoras.set('');
    }
  }

  protected async agregarProcedimiento(): Promise<void> {
    const r = await this.bitacora.agregarProcedimiento({
      fecha: this.fechaProc(),
      rotacion: this.rotacionProc(),
      procedimiento: this.procedimiento(),
      otro: this.otro(),
      modo: this.modo(),
      nota: this.notaProc(),
    });
    if (this.aplicar(r)) {
      this.procedimiento.set('');
      this.otro.set('');
      this.notaProc.set('');
    }
  }

  protected async borrar(tipo: 'horas' | 'procedimiento', id: string): Promise<void> {
    await this.bitacora.borrar(tipo, id);
  }

  /** PDF para presentar en la escuela, sin notas ni datos de pacientes (AMBO-303). */
  protected async exportarPdf(): Promise<void> {
    const bytes = generarPdf(
      bloquesPdfBitacora(
        this.bitacora.horas().map((r) => r.datos),
        this.bitacora.procedimientos().map((r) => r.datos),
        this.estudiante(),
      ),
      'Bitácora de prácticas',
    );
    const r = await this.archivos.entregar(`bitacora-${hoy()}.pdf`, bytes, 'application/pdf');
    this.mensaje.set(r === 'cancelado' ? 'No se compartió el PDF.' : 'PDF de la bitácora listo.');
  }

  private aplicar(r: ResultadoBitacora): boolean {
    if (r.ok) {
      this.errores.set([]);
      this.mensaje.set('Guardado.');
      return true;
    }
    this.errores.set(r.problemas);
    this.mensaje.set('');
    return false;
  }
}
