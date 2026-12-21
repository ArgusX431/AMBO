import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { COLECCION_PACIENTES, PacientesService } from './pacientes.service';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DatosLocalesFalso } from '../datos/datos-locales-falso';
import { DatosFicha, datosVacios } from '../modelos/paciente';

function datos(cambios: Partial<DatosFicha> = {}): DatosFicha {
  return { ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4', edad: 70, sexo: 'M', ...cambios };
}

describe('PacientesService (AMBO-247 a 254)', () => {
  let base: DatosLocalesFalso;
  let servicio: PacientesService;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [{ provide: DatosLocalesService, useValue: base }] });
    servicio = TestBed.inject(PacientesService);
  });

  it('crea una ficha activa con identificador mínimo', async () => {
    const r = await servicio.crear(datos({ identificador: ' JP ' }));
    expect(r.ok).toBe(true);
    expect(servicio.activas().map((f) => f.datos.identificador)).toEqual(['JP']);
    expect(servicio.activas()[0].datos.registro).toEqual([]);
  });

  it('no guarda si el identificador parece un DNI o un nombre', async () => {
    const dni = await servicio.crear(datos({ identificador: '30123456' }));
    const nombre = await servicio.crear(datos({ identificador: 'Juan Pérez' }));
    expect(dni.ok).toBe(false);
    expect(nombre.ok).toBe(false);
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
  });

  it('edita y conserva el registro (AMBO-249)', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    await servicio.agregarNota(r.registro.id, 'Control de signos vitales');
    await servicio.editar(r.registro.id, datos({ cama: '5' }));
    const f = (await servicio.leer(r.registro.id))!.datos;
    expect(f.cama).toBe('5');
    expect(f.registro.length).toBe(1);
  });

  it('las archivadas no aparecen en la guardia activa (AMBO-249)', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    await servicio.archivar(r.registro.id);
    expect(servicio.activas()).toEqual([]);
    expect(servicio.archivadas().length).toBe(1);
    await servicio.reactivar(r.registro.id);
    expect(servicio.activas().length).toBe(1);
  });

  it('la guardia se ordena por sector y cama (AMBO-254)', async () => {
    await servicio.crear(datos({ identificador: 'B', cama: '10' }));
    await servicio.crear(datos({ identificador: 'A', cama: '2' }));
    await servicio.crear(datos({ identificador: 'C', sector: 'Clínica', cama: '1' }));
    expect(servicio.activas().map((f) => f.datos.identificador)).toEqual(['C', 'A', 'B']);
  });

  it('agrega notas con fecha y hora, sin documentos (AMBO-253)', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    expect((await servicio.agregarNota(r.registro.id, '  ')).ok).toBe(false);
    expect((await servicio.agregarNota(r.registro.id, 'DNI 30123456')).ok).toBe(false);
    await servicio.agregarNota(r.registro.id, 'Primera');
    await servicio.agregarNota(r.registro.id, 'Segunda');
    const notas = (await servicio.leer(r.registro.id))!.datos.registro;
    expect(notas.map((n) => n.texto)).toEqual(['Primera', 'Segunda']);
    expect(notas[0].fecha < notas[1].fecha).toBe(true);
    await servicio.borrarNota(r.registro.id, notas[0].id);
    expect((await servicio.leer(r.registro.id))!.datos.registro.map((n) => n.texto)).toEqual(['Segunda']);
  });

  it('borra la ficha', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    expect(await servicio.borrar(r.registro.id)).toBe(true);
    expect(servicio.fichas()).toEqual([]);
  });
});
