import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonChip,
  IonContent,
  IonInput,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Registro } from '../../../core/datos/datos-locales.service';
import { PacientesService, ResultadoFicha } from '../../../core/servicios/pacientes.service';
import { EtiquetasService } from '../../../core/servicios/etiquetas.service';
import { TIPOS_HERIDA, evolucion, textoMedidas } from '../../../core/modelos/herida';
import { FichaPaciente, OPCIONES_ALTA, OpcionAlta, PRIORIDADES, Prioridad, SECCIONES_FICHA, ordenarRegistro, ordenarTareas, resumenEdadSexo } from '../../../core/modelos/paciente';

/** Ficha del paciente: datos, secciones (AMBO-248), registro de enfermería (AMBO-253) y archivo (AMBO-249). */
@Component({
  selector: 'app-ficha-paciente',
  templateUrl: './ficha-paciente.page.html',
  styleUrls: ['./ficha-paciente.page.scss'],
  imports: [
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonNote,
    IonTextarea,
    IonInput,
    IonCheckbox,
    IonChip,
    IonSelect,
    IonSelectOption,
    IonSegment,
    IonSegmentButton,
    IonButton,
    IonSpinner,
    IonText,
  ],
})
export class FichaPacientePage implements OnInit {
  private readonly pacientes = inject(PacientesService);
  private readonly router = inject(Router);
  protected readonly etiquetasPropias = inject(EtiquetasService);
  protected readonly prioridades = PRIORIDADES;
  protected readonly nuevaEtiqueta = signal('');
  protected readonly tiposHerida = TIPOS_HERIDA;
  protected readonly ubicacionHerida = signal('');
  protected readonly tipoHerida = signal('');
  protected readonly medidas = textoMedidas;
  /** Heridas con su último control, para el resumen (AMBO-263). */
  protected readonly heridas = computed(() =>
    (this.ficha()?.heridas ?? []).map((h) => ({ herida: h, ultimo: evolucion(h).at(-1) ?? null })),
  );
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly registro = signal<Registro<FichaPaciente> | null>(null);
  protected readonly cargando = signal(true);
  protected readonly nota = signal('');
  protected readonly errores = signal<string[]>([]);
  protected readonly confirmarBorrado = signal(false);
  protected readonly horaTarea = signal('');
  protected readonly textoTarea = signal('');
  protected readonly mostrarAlta = signal(false);
  protected readonly opcionAlta = signal<OpcionAlta | null>(null);
  protected readonly opcionesAlta = OPCIONES_ALTA;

  protected readonly secciones = SECCIONES_FICHA;
  protected readonly ficha = computed(() => this.registro()?.datos ?? null);
  protected readonly notas = computed(() => ordenarRegistro(this.ficha()?.registro ?? []));
  protected readonly resumen = computed(() => {
    const f = this.ficha();
    return f ? resumenEdadSexo(f) : '';
  });
  protected readonly tareas = computed(() => ordenarTareas(this.ficha()?.tareas ?? []));
  protected readonly escalas = computed(() => [...(this.ficha()?.escalas ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  protected readonly balances = computed(() => [...(this.ficha()?.balances ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha)));
  protected readonly seccionesConTexto = computed(() => {
    const f = this.ficha();
    return f ? this.secciones.filter((s) => f.secciones[s.id]) : [];
  });

  async ngOnInit(): Promise<void> {
    try {
      this.registro.set(await this.pacientes.leer(this.id));
    } catch {
      this.registro.set(null);
    }
    this.cargando.set(false);
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected async agregarNota(): Promise<void> {
    const r = await this.pacientes.agregarNota(this.id, this.nota());
    if (this.aplicar(r)) this.nota.set('');
  }

  protected async borrarNota(notaId: string): Promise<void> {
    this.aplicar(await this.pacientes.borrarNota(this.id, notaId));
  }

  /** Prioridad manual (AMBO-260): la define el profesional, la app no calcula riesgo. */
  protected async cambiarPrioridad(evento: Event): Promise<void> {
    const v = String((evento as CustomEvent<{ value?: string }>).detail.value ?? '');
    this.aplicar(await this.pacientes.cambiarPrioridad(this.id, v ? (v as Prioridad) : null));
  }

  protected tieneEtiqueta(nombre: string): boolean {
    return (this.ficha()?.etiquetas ?? []).includes(nombre);
  }

  protected async alternarEtiqueta(nombre: string): Promise<void> {
    this.aplicar(await this.pacientes.alternarEtiqueta(this.id, nombre));
  }

  /** Crea una etiqueta propia (AMBO-262) y la pone en esta ficha. */
  protected async crearEtiqueta(): Promise<void> {
    const nombre = this.nuevaEtiqueta().trim();
    const problemas = this.etiquetasPropias.crear(nombre);
    if (problemas.length) {
      this.errores.set(problemas);
      return;
    }
    this.nuevaEtiqueta.set('');
    this.aplicar(await this.pacientes.alternarEtiqueta(this.id, nombre));
  }

  /** Nueva herida (AMBO-263): ubicación y tipo; los controles se cargan en su pantalla. */
  protected async agregarHerida(): Promise<void> {
    const r = await this.pacientes.agregarHerida(this.id, this.ubicacionHerida(), this.tipoHerida());
    if (this.aplicar(r)) {
      this.ubicacionHerida.set('');
      this.tipoHerida.set('');
    }
  }

  /** Tareas y controles con hora (AMBO-255). */
  protected async agregarTarea(): Promise<void> {
    const r = await this.pacientes.agregarTarea(this.id, this.horaTarea(), this.textoTarea());
    if (this.aplicar(r)) {
      this.horaTarea.set('');
      this.textoTarea.set('');
    }
  }

  protected async alternarTarea(tareaId: string): Promise<void> {
    this.aplicar(await this.pacientes.alternarTarea(this.id, tareaId));
  }

  protected async borrarTarea(tareaId: string): Promise<void> {
    this.aplicar(await this.pacientes.borrarTarea(this.id, tareaId));
  }

  protected async alternarArchivo(): Promise<void> {
    const f = this.ficha();
    if (!f) return;
    const r = f.estado === 'activa' ? await this.pacientes.archivar(this.id) : await this.pacientes.reactivar(this.id);
    this.aplicar(r);
  }

  /** Primer toque pide confirmación; el segundo borra la ficha. */
  protected async borrar(): Promise<void> {
    if (!this.confirmarBorrado()) {
      this.confirmarBorrado.set(true);
      return;
    }
    await this.pacientes.borrar(this.id);
    await this.router.navigate(['/mi-guardia'], { replaceUrl: true });
  }

  /** Opciones al alta (AMBO-250): primero se elige, después se confirma. */
  protected elegirAlta(opcion: OpcionAlta): void {
    this.opcionAlta.set(opcion);
  }

  protected async confirmarAlta(): Promise<void> {
    const opcion = this.opcionAlta();
    if (!opcion) return;
    const r = await this.pacientes.darDeAlta(this.id, opcion);
    if (!r.ok) {
      this.errores.set(['No se pudo dar de alta. Probá de nuevo.']);
      return;
    }
    if (opcion === 'archivar') {
      this.registro.set(await this.pacientes.leer(this.id));
      this.mostrarAlta.set(false);
      this.opcionAlta.set(null);
      return;
    }
    await this.router.navigate([opcion === 'caso' ? '/mi-guardia/casos' : '/mi-guardia'], { replaceUrl: true });
  }

  private aplicar(r: ResultadoFicha): boolean {
    if (r.ok) {
      this.registro.set(r.registro);
      this.errores.set([]);
      return true;
    }
    this.errores.set(r.problemas);
    return false;
  }
}
