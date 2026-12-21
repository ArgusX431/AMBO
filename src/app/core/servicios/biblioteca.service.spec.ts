import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BibliotecaService } from './biblioteca.service';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DatosLocalesFalso } from '../datos/datos-locales-falso';
import { COLECCIONES_BIBLIOTECA, diagnosticoVacio, resultadoVacio } from '../modelos/biblioteca';

describe('BibliotecaService (AMBO-266 a 269)', () => {
  let base: DatosLocalesFalso;
  let servicio: BibliotecaService;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [{ provide: DatosLocalesService, useValue: base }] });
    servicio = TestBed.inject(BibliotecaService);
  });

  const diagnostico = () => ({ ...diagnosticoVacio(), titulo: 'Dolor al movilizarse', relacionadoCon: ['cirugía'], manifestadoPor: ['refiere dolor'] });

  it('guarda diagnósticos en la base del teléfono (AMBO-266)', async () => {
    const r = await servicio.guardarDiagnostico(diagnostico());
    expect(r.ok).toBe(true);
    expect(base.cantidad(COLECCIONES_BIBLIOTECA.diagnostico)).toBe(1);
    expect(servicio.diagnosticos()[0].titulo).toBe('Dolor al movilizarse');
    const mal = await servicio.guardarDiagnostico({ ...diagnosticoVacio(), titulo: 'Riesgo de caídas', tipo: 'riesgo' });
    expect(mal.ok).toBe(false);
  });

  it('en un riesgo descarta las características', async () => {
    await servicio.guardarDiagnostico({ ...diagnosticoVacio(), titulo: 'Caídas', tipo: 'riesgo', relacionadoCon: ['mareos'], manifestadoPor: ['x'] });
    expect(servicio.diagnosticos()[0].manifestadoPor).toEqual([]);
  });

  it('guarda resultados con escala de 1 a 5 e intervenciones con actividades (AMBO-267 y 268)', async () => {
    expect((await servicio.guardarResultado({ ...resultadoVacio(), titulo: 'Control del dolor' })).ok).toBe(false);
    expect((await servicio.guardarResultado({ ...resultadoVacio(), titulo: 'Control del dolor', indicadores: ['Refiere dolor controlado'] })).ok).toBe(true);
    expect(servicio.resultados()[0].escala.map((n) => n.valor)).toEqual([1, 2, 3, 4, 5]);
    expect((await servicio.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: [] })).ok).toBe(false);
    expect((await servicio.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: ['Valorar con EVA', ' '] })).ok).toBe(true);
    expect(servicio.intervenciones()[0].actividades).toEqual(['Valorar con EVA']);
  });

  it('relaciona y sugiere al elegir un diagnóstico (AMBO-269)', async () => {
    const d = await servicio.guardarDiagnostico(diagnostico());
    const r = await servicio.guardarResultado({ ...resultadoVacio(), titulo: 'Control del dolor', indicadores: ['a'] });
    const i = await servicio.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: ['a'] });
    if (!d.ok || !r.ok || !i.ok) throw new Error('no guardó');
    await servicio.guardarRelacion(d.id, { resultados: [r.id, 'no-existe'], intervenciones: [i.id] });
    expect(servicio.relacionDe(d.id)).toEqual({ resultados: [r.id], intervenciones: [i.id] });
    const s = servicio.sugerencias(d.id);
    expect(s.resultados.map((x) => x.titulo)).toEqual(['Control del dolor']);
    expect(s.intervenciones.map((x) => x.titulo)).toEqual(['Manejo del dolor']);
    // Se lee igual después de recargar.
    await servicio.cargar();
    expect(servicio.sugerencias(d.id).intervenciones.length).toBe(1);
  });

  it('al borrar, saca el elemento de las relaciones', async () => {
    const d = await servicio.guardarDiagnostico(diagnostico());
    const i = await servicio.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: ['a'] });
    if (!d.ok || !i.ok) throw new Error('no guardó');
    await servicio.guardarRelacion(d.id, { resultados: [], intervenciones: [i.id] });
    await servicio.borrar('intervencion', i.id);
    expect(servicio.relacionDe(d.id).intervenciones).toEqual([]);
    await servicio.borrar('diagnostico', d.id);
    expect(base.cantidad(COLECCIONES_BIBLIOTECA.relacion)).toBe(0);
  });
});
