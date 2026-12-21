import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { BibliotecaService, ResultadoGuardado } from '../../../../core/servicios/biblioteca.service';
import { TIPOS_BIBLIOTECA, TipoBiblioteca, diagnosticoVacio, resultadoVacio } from '../../../../core/modelos/biblioteca';
import { NivelResultado, TipoDiagnostico, enunciado } from '../../../../core/modelos/lenguaje-enfermero.model';
import { lineas } from '../../../../core/modelos/omaha';

const TIPOS_DIAGNOSTICO: { id: TipoDiagnostico; nombre: string }[] = [
  { id: 'real', nombre: 'Real' },
  { id: 'riesgo', nombre: 'Riesgo' },
  { id: 'promocion', nombre: 'Promoción' },
];

/** Crear o editar un diagnóstico, resultado o intervención de la biblioteca personal (AMBO-266 a 269). */
@Component({
  selector: 'app-elemento-biblioteca',
  templateUrl: './elemento-biblioteca.page.html',
  imports: [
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
    IonInput,
    IonTextarea,
    IonSegment,
    IonSegmentButton,
    IonCheckbox,
    IonButton,
    IonNote,
    IonText,
  ],
})
export class ElementoBibliotecaPage implements OnInit {
  protected readonly biblioteca = inject(BibliotecaService);
  private readonly router = inject(Router);
  private readonly params = inject(ActivatedRoute).snapshot.paramMap;

  protected readonly tipo = (this.params.get('tipo') ?? 'diagnostico') as TipoBiblioteca;
  private readonly idRuta = this.params.get('id');
  protected readonly id = signal<string | null>(this.idRuta && this.idRuta !== 'nuevo' ? this.idRuta : null);
  protected readonly info = TIPOS_BIBLIOTECA.find((t) => t.id === this.tipo) ?? TIPOS_BIBLIOTECA[0];
  protected readonly tiposDiagnostico = TIPOS_DIAGNOSTICO;

  protected readonly titulo = signal('');
  // Diagnóstico
  protected readonly tipoDiagnostico = signal<TipoDiagnostico>('real');
  protected readonly dominio = signal('');
  protected readonly rc = signal('');
  protected readonly mp = signal('');
  protected readonly resultadosElegidos = signal<string[]>([]);
  protected readonly intervencionesElegidas = signal<string[]>([]);
  // Resultado
  protected readonly indicadores = signal('');
  protected readonly escala = signal<NivelResultado[]>(resultadoVacio().escala);
  // Intervención
  protected readonly actividades = signal('');

  protected readonly errores = signal<string[]>([]);
  protected readonly guardado = signal(false);
  protected readonly confirmarBorrado = signal(false);
  protected readonly noEncontrado = signal(false);

  protected readonly vistaPrevia = computed(() =>
    enunciado({
      ...diagnosticoVacio(),
      id: 'x',
      titulo: this.titulo() || '…',
      tipo: this.tipoDiagnostico(),
      relacionadoCon: lineas(this.rc()),
      manifestadoPor: this.tipoDiagnostico() === 'riesgo' ? [] : lineas(this.mp()),
    }),
  );

  async ngOnInit(): Promise<void> {
    if (!this.biblioteca.disponible) return;
    await this.biblioteca.cargar();
    const id = this.id();
    if (!id) return;
    if (this.tipo === 'diagnostico') {
      const d = this.biblioteca.diagnosticos().find((x) => x.id === id);
      if (!d) return this.noEncontrado.set(true);
      this.titulo.set(d.titulo);
      this.tipoDiagnostico.set(d.tipo);
      this.dominio.set(d.dominio);
      this.rc.set(d.relacionadoCon.join('\n'));
      this.mp.set(d.manifestadoPor.join('\n'));
      const rel = this.biblioteca.relacionDe(id);
      this.resultadosElegidos.set([...rel.resultados]);
      this.intervencionesElegidas.set([...rel.intervenciones]);
    } else if (this.tipo === 'resultado') {
      const r = this.biblioteca.resultados().find((x) => x.id === id);
      if (!r) return this.noEncontrado.set(true);
      this.titulo.set(r.titulo);
      this.indicadores.set(r.indicadores.join('\n'));
      this.escala.set(r.escala.map((n) => ({ ...n })));
    } else {
      const i = this.biblioteca.intervenciones().find((x) => x.id === id);
      if (!i) return this.noEncontrado.set(true);
      this.titulo.set(i.titulo);
      this.actividades.set(i.actividades.join('\n'));
    }
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected elegirTipoDiagnostico(evento: Event): void {
    this.tipoDiagnostico.set(this.valor(evento) as TipoDiagnostico);
  }

  protected cambiarNivel(valor: number, evento: Event): void {
    const texto = this.valor(evento);
    this.escala.update((e) => e.map((n) => (n.valor === valor ? { ...n, texto } : n)));
  }

  protected alternar(lista: 'resultados' | 'intervenciones', id: string): void {
    const s = lista === 'resultados' ? this.resultadosElegidos : this.intervencionesElegidas;
    s.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  protected async guardar(): Promise<void> {
    const id = this.id() ?? undefined;
    let r: ResultadoGuardado;
    if (this.tipo === 'diagnostico') {
      r = await this.biblioteca.guardarDiagnostico(
        {
          ...diagnosticoVacio(),
          titulo: this.titulo(),
          tipo: this.tipoDiagnostico(),
          dominio: this.dominio(),
          relacionadoCon: lineas(this.rc()),
          manifestadoPor: lineas(this.mp()),
        },
        id,
      );
      if (r.ok) {
        await this.biblioteca.guardarRelacion(r.id, { resultados: this.resultadosElegidos(), intervenciones: this.intervencionesElegidas() });
      }
    } else if (this.tipo === 'resultado') {
      r = await this.biblioteca.guardarResultado({ titulo: this.titulo(), indicadores: lineas(this.indicadores()), escala: this.escala() }, id);
    } else {
      r = await this.biblioteca.guardarIntervencion({ titulo: this.titulo(), actividades: lineas(this.actividades()) }, id);
    }
    if (r.ok) {
      this.id.set(r.id);
      this.errores.set([]);
      this.guardado.set(true);
    } else {
      this.errores.set(r.problemas);
      this.guardado.set(false);
    }
  }

  protected async borrar(): Promise<void> {
    const id = this.id();
    if (!id) return;
    if (!this.confirmarBorrado()) {
      this.confirmarBorrado.set(true);
      return;
    }
    await this.biblioteca.borrar(this.tipo, id);
    await this.router.navigate(['/pae/biblioteca'], { replaceUrl: true });
  }
}
