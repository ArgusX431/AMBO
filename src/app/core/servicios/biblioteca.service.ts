import { Injectable, computed, inject, signal } from '@angular/core';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DiagnosticoEnfermero, IntervencionEnfermera, ResultadoEnfermero } from '../modelos/lenguaje-enfermero.model';
import { nuevoId } from '../modelos/paciente';
import {
  COLECCIONES_BIBLIOTECA,
  DatosDiagnostico,
  DatosIntervencion,
  DatosResultado,
  RelacionBiblioteca,
  TipoBiblioteca,
  limpiarRelacion,
  porTitulo,
  problemasDeDiagnosticoPropio,
  problemasDeIntervencion,
  problemasDeResultado,
} from '../modelos/biblioteca';

export type ResultadoGuardado = { ok: true; id: string } | { ok: false; problemas: string[] };

/** Biblioteca personal (AMBO-266 a 269), guardada solo en el teléfono. */
@Injectable({ providedIn: 'root' })
export class BibliotecaService {
  private readonly datos = inject(DatosLocalesService);

  readonly diagnosticos = signal<DiagnosticoEnfermero[]>([]);
  readonly resultados = signal<ResultadoEnfermero[]>([]);
  readonly intervenciones = signal<IntervencionEnfermera[]>([]);
  readonly relaciones = signal<Record<string, RelacionBiblioteca>>({});
  readonly vacia = computed(() => !this.diagnosticos().length && !this.resultados().length && !this.intervenciones().length);

  get disponible(): boolean {
    return this.datos.disponible;
  }

  async cargar(): Promise<void> {
    const [d, r, i, rel] = await Promise.all([
      this.datos.listar<DatosDiagnostico>(COLECCIONES_BIBLIOTECA.diagnostico),
      this.datos.listar<DatosResultado>(COLECCIONES_BIBLIOTECA.resultado),
      this.datos.listar<DatosIntervencion>(COLECCIONES_BIBLIOTECA.intervencion),
      this.datos.listar<RelacionBiblioteca>(COLECCIONES_BIBLIOTECA.relacion),
    ]);
    this.diagnosticos.set(d.map((x) => ({ ...x.datos, id: x.id })).sort(porTitulo));
    this.resultados.set(r.map((x) => ({ ...x.datos, id: x.id })).sort(porTitulo));
    this.intervenciones.set(i.map((x) => ({ ...x.datos, id: x.id })).sort(porTitulo));
    this.relaciones.set(Object.fromEntries(rel.map((x) => [x.id, x.datos])));
  }

  /** Diagnóstico con palabras propias (AMBO-266). Sin id crea uno nuevo. */
  async guardarDiagnostico(d: DatosDiagnostico, id?: string): Promise<ResultadoGuardado> {
    const limpio: DatosDiagnostico = {
      ...d,
      titulo: d.titulo.trim(),
      dominio: d.dominio.trim(),
      relacionadoCon: d.relacionadoCon.map((x) => x.trim()).filter(Boolean),
      manifestadoPor: d.tipo === 'riesgo' ? [] : d.manifestadoPor.map((x) => x.trim()).filter(Boolean),
    };
    return this.guardar('diagnostico', limpio, problemasDeDiagnosticoPropio(limpio), id);
  }

  /** Resultado con indicadores y escala de 1 a 5 (AMBO-267). */
  async guardarResultado(r: DatosResultado, id?: string): Promise<ResultadoGuardado> {
    const limpio: DatosResultado = {
      titulo: r.titulo.trim(),
      indicadores: r.indicadores.map((x) => x.trim()).filter(Boolean),
      escala: r.escala.map((n) => ({ ...n, texto: n.texto.trim() })),
    };
    return this.guardar('resultado', limpio, problemasDeResultado(limpio), id);
  }

  /** Intervención con actividades (AMBO-268). */
  async guardarIntervencion(i: DatosIntervencion, id?: string): Promise<ResultadoGuardado> {
    const limpio: DatosIntervencion = { ...i, titulo: i.titulo.trim(), actividades: i.actividades.map((x) => x.trim()).filter(Boolean) };
    return this.guardar('intervencion', limpio, problemasDeIntervencion(limpio), id);
  }

  /** Relaciones de un diagnóstico con resultados e intervenciones (AMBO-269). */
  async guardarRelacion(diagnosticoId: string, rel: RelacionBiblioteca): Promise<void> {
    const limpia = limpiarRelacion(
      rel,
      this.resultados().map((r) => r.id),
      this.intervenciones().map((i) => i.id),
    );
    const coleccion = COLECCIONES_BIBLIOTECA.relacion;
    if (await this.datos.leer(coleccion, diagnosticoId)) await this.datos.actualizar(coleccion, diagnosticoId, limpia);
    else await this.datos.crear(coleccion, diagnosticoId, limpia);
    this.relaciones.update((r) => ({ ...r, [diagnosticoId]: limpia }));
  }

  relacionDe(diagnosticoId: string): RelacionBiblioteca {
    return this.relaciones()[diagnosticoId] ?? { resultados: [], intervenciones: [] };
  }

  /** Lo que se sugiere al elegir un diagnóstico en un PAE nuevo (AMBO-269). */
  sugerencias(diagnosticoId: string): { resultados: ResultadoEnfermero[]; intervenciones: IntervencionEnfermera[] } {
    const rel = this.relacionDe(diagnosticoId);
    return {
      resultados: this.resultados().filter((r) => rel.resultados.includes(r.id)),
      intervenciones: this.intervenciones().filter((i) => rel.intervenciones.includes(i.id)),
    };
  }

  /** Borra el elemento y lo saca de las relaciones. */
  async borrar(tipo: TipoBiblioteca, id: string): Promise<void> {
    await this.datos.borrar(COLECCIONES_BIBLIOTECA[tipo], id);
    if (tipo === 'diagnostico') {
      await this.datos.borrar(COLECCIONES_BIBLIOTECA.relacion, id);
    } else {
      for (const [diagnosticoId, rel] of Object.entries(this.relaciones())) {
        const campo = tipo === 'resultado' ? 'resultados' : 'intervenciones';
        if (rel[campo].includes(id)) {
          await this.datos.actualizar(COLECCIONES_BIBLIOTECA.relacion, diagnosticoId, { ...rel, [campo]: rel[campo].filter((x) => x !== id) });
        }
      }
    }
    await this.cargar();
  }

  private async guardar(tipo: TipoBiblioteca, datos: object, problemas: string[], id?: string): Promise<ResultadoGuardado> {
    if (problemas.length) return { ok: false, problemas };
    const coleccion = COLECCIONES_BIBLIOTECA[tipo];
    if (id) {
      await this.datos.actualizar(coleccion, id, datos);
    } else {
      id = nuevoId();
      await this.datos.crear(coleccion, id, datos);
    }
    await this.cargar();
    return { ok: true, id };
  }
}
