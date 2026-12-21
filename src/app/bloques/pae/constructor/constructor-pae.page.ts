import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PaeService } from '../../../core/servicios/pae.service';
import { BibliotecaService } from '../../../core/servicios/biblioteca.service';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { ArchivosService } from '../../../core/servicios/archivos.service';
import { generarPdf } from '../../../core/utilidades/pdf';
import { AVISO_CONFIDENCIAL, bloquesPdfPae, nombreArchivoPae } from '../../../core/modelos/pae-pdf';
import {
  CATEGORIAS_INTERVENCION,
  CategoriaIntervencion,
  IntervencionEnfermera,
  TipoDiagnostico,
  enunciado,
} from '../../../core/modelos/lenguaje-enfermero.model';
import { DOMINIOS_OMAHA, MODIFICADORES_TIPO, PROBLEMAS_OMAHA, diagnosticoDesdeOmaha, lineas } from '../../../core/modelos/omaha';
import { nuevoId, resumenEdadSexo } from '../../../core/modelos/paciente';
import {
  EjecucionPae,
  ItemPae,
  PASOS_PAE,
  Pae,
  PasoPae,
  VALORES_ESCALA,
  ValorEscala,
  candidatosEjecucion,
  nuevoItem,
  problemasDeItem,
  textoNivel,
  textoSistema,
} from '../../../core/modelos/pae';

/** Constructor de PAE en cuatro pasos (AMBO-276 a 279). Cada cambio se guarda en el teléfono. */
@Component({
  selector: 'app-constructor-pae',
  templateUrl: './constructor-pae.page.html',
  styleUrls: ['./constructor-pae.page.scss'],
  imports: [
    DatePipe,
    RouterLink,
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
    IonListHeader,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonCheckbox,
    IonButton,
    IonNote,
    IonText,
    IonSpinner,
  ],
})
export class ConstructorPaePage implements OnInit {
  private readonly servicio = inject(PaeService);
  protected readonly biblioteca = inject(BibliotecaService);
  private readonly pacientes = inject(PacientesService);
  private readonly router = inject(Router);
  private readonly archivos = inject(ArchivosService);
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly pasos = PASOS_PAE;
  protected readonly valores = VALORES_ESCALA;
  protected readonly categorias = CATEGORIAS_INTERVENCION;
  protected readonly tiposOmaha = MODIFICADORES_TIPO;
  protected readonly dominios = DOMINIOS_OMAHA;
  protected readonly problemasOmaha = PROBLEMAS_OMAHA;
  protected readonly enunciado = enunciado;
  protected readonly sistema = textoSistema;
  protected readonly nivel = textoNivel;
  protected readonly faltan = problemasDeItem;

  protected readonly pae = signal<Pae | null>(null);
  protected readonly cargando = signal(true);
  protected readonly paso = signal<PasoPae>('valoracion');
  protected readonly candidatos = signal<EjecucionPae[]>([]);
  protected readonly errores = signal<string[]>([]);
  protected readonly confirmarBorrado = signal(false);
  protected readonly avisoConfidencial = AVISO_CONFIDENCIAL;
  protected readonly confirmoCompleto = signal(false);
  protected readonly mensajeExportar = signal('');

  // Paso de diagnóstico: de dónde se agrega.
  protected readonly origen = signal<'biblioteca' | 'omaha'>('biblioteca');
  protected readonly diagnosticoBiblioteca = signal('');
  protected readonly problemaOmaha = signal('');
  protected readonly tipoOmaha = signal<TipoDiagnostico>('real');
  protected readonly tituloOmaha = signal('');
  protected readonly rcOmaha = signal('');
  protected readonly mpOmaha = signal('');
  // Ejecución: nota propia.
  protected readonly notaPropia = signal('');

  protected readonly resumen = computed(() => {
    const v = this.pae()?.valoracion;
    return v ? resumenEdadSexo(v) : '';
  });
  protected readonly incluidos = computed(() => new Set((this.pae()?.ejecucion ?? []).map((e) => e.id)));
  protected readonly ejecucionOrdenada = computed(() => [...(this.pae()?.ejecucion ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha)));

  async ngOnInit(): Promise<void> {
    if (!this.servicio.disponible) {
      this.cargando.set(false);
      return;
    }
    try {
      const r = await this.servicio.leer(this.id);
      this.pae.set(r?.datos ?? null);
      // Desde un caso ficticio se arranca con Omaha (AMBO-308).
      if (r?.datos.desdeCaso) this.origen.set('omaha');
      await this.biblioteca.cargar();
      if (r?.datos.fichaId) {
        const ficha = await this.pacientes.leer(r.datos.fichaId);
        if (ficha) this.candidatos.set(candidatosEjecucion(ficha.datos));
      }
    } catch {
      this.pae.set(null);
    }
    this.cargando.set(false);
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected elegirPaso(evento: Event): void {
    this.paso.set(this.valor(evento) as PasoPae);
    this.errores.set([]);
  }

  /** Aplica un cambio y lo guarda. */
  private async cambiar(cambio: (p: Pae) => Pae): Promise<void> {
    const actual = this.pae();
    if (!actual) return;
    const nuevo = cambio(actual);
    this.pae.set(nuevo);
    await this.servicio.guardar(this.id, nuevo);
  }

  private async cambiarItem(itemId: string, cambio: (i: ItemPae) => ItemPae): Promise<void> {
    await this.cambiar((p) => ({ ...p, items: p.items.map((i) => (i.id === itemId ? cambio(i) : i)) }));
  }

  // ---- Valoración (AMBO-276)

  protected async escribirValoracion(evento: Event): Promise<void> {
    const datos = this.valor(evento);
    await this.cambiar((p) => ({ ...p, valoracion: { ...p.valoracion, datos } }));
  }

  protected async actualizarDesdeFicha(): Promise<void> {
    const p = this.pae();
    if (!p) return;
    const nuevo = await this.servicio.actualizarDesdeFicha(this.id, p);
    if (nuevo) this.pae.set(nuevo);
  }

  // ---- Diagnóstico (AMBO-277)

  protected elegirOrigen(evento: Event): void {
    this.origen.set(this.valor(evento) as 'biblioteca' | 'omaha');
    this.errores.set([]);
  }

  protected nombreDominio(id: string): string {
    return this.dominios.find((d) => d.id === id)?.nombre ?? '';
  }

  protected async agregarDiagnostico(): Promise<void> {
    if (this.origen() === 'biblioteca') {
      const d = this.biblioteca.diagnosticos().find((x) => x.id === this.diagnosticoBiblioteca());
      if (!d) return this.errores.set(['Elegí un diagnóstico de tu biblioteca.']);
      await this.cambiar((p) => ({ ...p, items: [...p.items, nuevoItem(nuevoId(), { ...d }, 'biblioteca')] }));
      this.diagnosticoBiblioteca.set('');
    } else {
      const problema = this.problemasOmaha.find((x) => x.id === this.problemaOmaha());
      if (!problema) return this.errores.set(['Elegí un problema Omaha.']);
      const d = diagnosticoDesdeOmaha(
        problema,
        this.nombreDominio(problema.dominio),
        this.tipoOmaha(),
        this.tituloOmaha(),
        lineas(this.rcOmaha()),
        lineas(this.mpOmaha()),
      );
      await this.cambiar((p) => ({ ...p, items: [...p.items, nuevoItem(nuevoId(), d, 'omaha')] }));
      this.problemaOmaha.set('');
      this.tituloOmaha.set('');
      this.rcOmaha.set('');
      this.mpOmaha.set('');
    }
    this.errores.set([]);
  }

  protected async quitarDiagnostico(itemId: string): Promise<void> {
    await this.cambiar((p) => ({ ...p, items: p.items.filter((i) => i.id !== itemId) }));
  }

  // ---- Planificación (AMBO-278)

  /** Resultados de la biblioteca, primero los relacionados con el diagnóstico. */
  protected resultadosPara(item: ItemPae): { id: string; titulo: string; sugerido: boolean }[] {
    const sugeridos = new Set(this.biblioteca.sugerencias(item.diagnostico.id).resultados.map((r) => r.id));
    return this.biblioteca
      .resultados()
      .map((r) => ({ id: r.id, titulo: r.titulo, sugerido: sugeridos.has(r.id) }))
      .sort((a, b) => Number(b.sugerido) - Number(a.sugerido));
  }

  protected intervencionesPara(item: ItemPae): { intervencion: IntervencionEnfermera; sugerida: boolean }[] {
    const sugeridas = new Set(this.biblioteca.sugerencias(item.diagnostico.id).intervenciones.map((i) => i.id));
    return this.biblioteca
      .intervenciones()
      .map((i) => ({ intervencion: i, sugerida: sugeridas.has(i.id) }))
      .sort((a, b) => Number(b.sugerida) - Number(a.sugerida));
  }

  protected tieneIntervencion(item: ItemPae, id: string): boolean {
    return item.intervenciones.some((i) => i.id === id);
  }

  protected categoriaDe(item: ItemPae, id: string): string {
    return item.intervenciones.find((i) => i.id === id)?.categoria ?? '';
  }

  /** Usa las relaciones guardadas: pone el resultado y las intervenciones relacionadas. */
  protected async usarSugeridos(item: ItemPae): Promise<void> {
    const s = this.biblioteca.sugerencias(item.diagnostico.id);
    await this.cambiarItem(item.id, (i) => ({
      ...i,
      resultado: i.resultado ?? (s.resultados[0] ? { ...s.resultados[0] } : null),
      intervenciones: [...i.intervenciones, ...s.intervenciones.filter((x) => !i.intervenciones.some((y) => y.id === x.id)).map((x) => ({ ...x }))],
    }));
  }

  protected async elegirResultado(item: ItemPae, evento: Event): Promise<void> {
    const r = this.biblioteca.resultados().find((x) => x.id === this.valor(evento));
    await this.cambiarItem(item.id, (i) => ({ ...i, resultado: r ? { ...r } : null }));
  }

  protected async elegirPuntaje(item: ItemPae, campo: 'puntajeInicial' | 'puntajeMeta' | 'puntajeEvaluacion', evento: Event): Promise<void> {
    const v = Number(this.valor(evento));
    const puntaje = (VALORES_ESCALA as number[]).includes(v) ? (v as ValorEscala) : null;
    await this.cambiarItem(item.id, (i) => ({ ...i, [campo]: puntaje }));
  }

  protected async alternarIntervencion(item: ItemPae, intervencion: IntervencionEnfermera): Promise<void> {
    await this.cambiarItem(item.id, (i) => ({
      ...i,
      intervenciones: i.intervenciones.some((x) => x.id === intervencion.id)
        ? i.intervenciones.filter((x) => x.id !== intervencion.id)
        : [...i.intervenciones, { ...intervencion }],
    }));
  }

  protected async elegirCategoria(item: ItemPae, intervencionId: string, evento: Event): Promise<void> {
    const categoria = this.valor(evento) as CategoriaIntervencion;
    await this.cambiarItem(item.id, (i) => ({
      ...i,
      intervenciones: i.intervenciones.map((x) => (x.id === intervencionId ? { ...x, categoria } : x)),
    }));
  }

  // ---- Ejecución y evaluación (AMBO-279)

  protected async alternarEjecucion(c: EjecucionPae): Promise<void> {
    await this.cambiar((p) => ({
      ...p,
      ejecucion: p.ejecucion.some((e) => e.id === c.id) ? p.ejecucion.filter((e) => e.id !== c.id) : [...p.ejecucion, c],
    }));
  }

  protected async agregarNotaPropia(): Promise<void> {
    const texto = this.notaPropia().trim();
    if (!texto) return;
    const nota: EjecucionPae = { id: `propia-${nuevoId()}`, fecha: new Date().toISOString(), texto, origen: 'propia' };
    await this.cambiar((p) => ({ ...p, ejecucion: [...p.ejecucion, nota] }));
    this.notaPropia.set('');
  }

  protected async quitarEjecucion(id: string): Promise<void> {
    await this.cambiar((p) => ({ ...p, ejecucion: p.ejecucion.filter((e) => e.id !== id) }));
  }

  protected async escribirEvaluacion(item: ItemPae, evento: Event): Promise<void> {
    const texto = this.valor(evento);
    await this.cambiarItem(item.id, (i) => ({ ...i, evaluacion: texto }));
  }

  // ---- Exportar (AMBO-280, 281 y 283)

  /** PDF anónimo: "Paciente A", sin sector ni cama. Se genera en el teléfono. */
  protected async pdfAnonimo(): Promise<void> {
    await this.exportar(true);
  }

  /** PDF completo: solo con la confirmación explícita tildada. */
  protected async pdfCompleto(): Promise<void> {
    if (!this.confirmoCompleto()) {
      this.mensajeExportar.set('Para exportar con el identificador, tildá la confirmación.');
      return;
    }
    await this.exportar(false);
    this.confirmoCompleto.set(false);
  }

  private async exportar(anonimo: boolean): Promise<void> {
    const p = this.pae();
    if (!p) return;
    const bytes = generarPdf(bloquesPdfPae(p, anonimo), anonimo ? 'PAE anónimo' : 'PAE');
    const r = await this.archivos.entregar(nombreArchivoPae(p, anonimo), bytes, 'application/pdf');
    this.mensajeExportar.set(r === 'cancelado' ? 'No se compartió el PDF.' : anonimo ? 'PDF anónimo listo.' : 'PDF completo listo.');
  }

  protected async guardarComoCaso(): Promise<void> {
    const casoId = await this.servicio.guardarComoCaso(this.id);
    this.mensajeExportar.set(casoId ? 'Se guardó una copia anónima en Mis PAE.' : 'No se pudo guardar la copia.');
  }

  // ---- Borrar

  protected async borrar(): Promise<void> {
    if (!this.confirmarBorrado()) {
      this.confirmarBorrado.set(true);
      return;
    }
    await this.servicio.borrar(this.id);
    await this.router.navigate(['/pae/planes'], { replaceUrl: true });
  }
}
