import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { COLECCION_PAE, PaeService } from './pae.service';
import { PacientesService } from './pacientes.service';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DatosLocalesFalso } from '../datos/datos-locales-falso';
import { datosVacios } from '../modelos/paciente';

describe('PaeService (AMBO-276)', () => {
  let base: DatosLocalesFalso;

  beforeEach(() => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [{ provide: DatosLocalesService, useValue: base }] });
  });

  it('crea un PAE en blanco o precargado con la ficha', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4', secciones: { ...datosVacios().secciones, alergias: 'Penicilina' } });
    if (!r.ok) throw new Error('no creó');
    const servicio = TestBed.inject(PaeService);
    const vacio = await servicio.crear(null);
    const conFicha = await servicio.crear(r.registro.id);
    expect(base.cantidad(COLECCION_PAE)).toBe(2);
    expect((await servicio.leer(vacio))!.datos.valoracion.identificador).toBe('');
    const p = (await servicio.leer(conFicha))!.datos;
    expect(p.fichaId).toBe(r.registro.id);
    expect(p.valoracion.alergias).toBe('Penicilina');
  });

  it('actualiza la valoración con la ficha sin perder lo escrito', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    if (!r.ok) throw new Error('no creó');
    const servicio = TestBed.inject(PaeService);
    const id = await servicio.crear(r.registro.id);
    const p = (await servicio.leer(id))!.datos;
    await servicio.guardar(id, { ...p, valoracion: { ...p.valoracion, datos: 'Mi valoración' } });
    await pacientes.agregarEscala(r.registro.id, { escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 15, maximo: 15, interpretacion: 'Leve' });
    const nuevo = await servicio.actualizarDesdeFicha(id, (await servicio.leer(id))!.datos);
    expect(nuevo!.valoracion.escalas.length).toBe(1);
    expect(nuevo!.valoracion.datos).toBe('Mi valoración');
  });

  it('guarda una copia anónima como caso de estudio (AMBO-283)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JPZ', sector: 'UTI', cama: '4' });
    if (!r.ok) throw new Error('no creó');
    const servicio = TestBed.inject(PaeService);
    const id = await servicio.crear(r.registro.id);
    const casoId = await servicio.guardarComoCaso(id);
    const caso = (await servicio.leer(casoId!))!.datos;
    expect(caso.caso).toBe(true);
    expect(caso.fichaId).toBeNull();
    expect(JSON.stringify(caso)).not.toContain('JPZ');
    expect(base.cantidad(COLECCION_PAE)).toBe(2);
  });
});
