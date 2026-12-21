import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { COLECCION_CASOS_ANONIMOS, COLECCION_PACIENTES, PacientesService } from './pacientes.service';
import { AjustesGuardiaService } from './ajustes-guardia.service';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DatosLocalesFalso } from '../datos/datos-locales-falso';
import { DatosFicha, datosVacios } from '../modelos/paciente';
import { controlVacio } from '../modelos/herida';

function datos(cambios: Partial<DatosFicha> = {}): DatosFicha {
  return { ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4', edad: 70, sexo: 'M', ...cambios };
}

describe('PacientesService (AMBO-247 a 254)', () => {
  let base: DatosLocalesFalso;
  let servicio: PacientesService;

  beforeEach(() => {
    localStorage.clear();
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

  describe('alta, borrado automático y anonimización (AMBO-250, 251 y 264)', () => {
    async function fichaCompleta(): Promise<string> {
      const r = await servicio.crear(datos({ identificador: 'JP', cama: '4', secciones: { ...datosVacios().secciones, alergias: 'Penicilina' } }));
      if (!r.ok) throw new Error('no creó');
      base.ahora = () => '2026-12-21T08:00:00.000Z';
      await servicio.agregarNota(r.registro.id, 'Ingresa al servicio');
      base.ahora = () => '2026-12-21T10:30:00.000Z';
      await servicio.agregarEscala(r.registro.id, { escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 15, maximo: 15, interpretacion: 'Leve' });
      base.ahora = () => '2026-12-21T14:00:00.000Z';
      await servicio.agregarBalance(r.registro.id, { ingresos: 2000, egresos: 1500, texto: '+500 ml' });
      return r.registro.id;
    }

    it('guarda escalas y balances con fecha y hora (AMBO-252)', async () => {
      const id = await fichaCompleta();
      const f = (await servicio.leer(id))!.datos;
      expect(f.escalas).toEqual([expect.objectContaining({ titulo: 'Glasgow', puntaje: 15, fecha: '2026-12-21T10:30:00.000Z' })]);
      expect(f.balances).toEqual([expect.objectContaining({ texto: '+500 ml', fecha: '2026-12-21T14:00:00.000Z' })]);
    });

    it('el caso anónimo no conserva identificador, cama ni fechas', async () => {
      const id = await fichaCompleta();
      const r = await servicio.darDeAlta(id, 'caso');
      expect(r.ok).toBe(true);
      expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
      const [caso] = await servicio.casosAnonimos();
      const texto = JSON.stringify(caso.datos);
      expect(texto).not.toContain('JP');
      expect(texto).not.toContain('2026');
      expect(caso.datos).not.toHaveProperty('identificador');
      expect(caso.datos).not.toHaveProperty('cama');
      expect(caso.datos.secciones.alergias).toBe('Penicilina');
      expect(caso.datos.registro).toEqual([{ minutos: 0, texto: 'Ingresa al servicio' }]);
      expect(caso.datos.escalas[0].minutos).toBe(150);
      expect(caso.datos.balances[0].minutos).toBe(360);
      expect(await servicio.borrarCaso(caso.id)).toBe(true);
      expect(base.cantidad(COLECCION_CASOS_ANONIMOS)).toBe(0);
    });

    it('al alta se puede archivar o borrar', async () => {
      const a = await fichaCompleta();
      await servicio.darDeAlta(a, 'archivar');
      expect((await servicio.leer(a))!.datos.archivadaEl).toBe('2026-12-21T14:00:00.000Z');
      expect(servicio.activas()).toEqual([]);
      await servicio.darDeAlta(a, 'borrar');
      expect(await servicio.leer(a)).toBeNull();
    });

    it('borra solas las archivadas que pasaron el plazo, nunca las activas', async () => {
      const archivada = await fichaCompleta();
      await servicio.archivar(archivada);
      const activa = await servicio.crear(datos({ identificador: 'AG', cama: '5' }));
      base.ahora = () => '2027-01-19T14:00:00.000Z'; // 29 días
      await servicio.cargar();
      expect(servicio.fichas().length).toBe(2);
      base.ahora = () => '2027-01-20T14:00:00.000Z'; // 30 días
      await servicio.cargar();
      expect(servicio.fichas().map((f) => f.datos.identificador)).toEqual(['AG']);
      expect(activa.ok).toBe(true);
    });

    it('respeta el plazo elegido en Ajustes, y "nunca" no borra', async () => {
      const id = await fichaCompleta();
      await servicio.archivar(id);
      TestBed.inject(AjustesGuardiaService).cambiarDiasBorrado(null);
      base.ahora = () => '2028-01-01T00:00:00.000Z';
      await servicio.cargar();
      expect(servicio.fichas().length).toBe(1);
      TestBed.inject(AjustesGuardiaService).cambiarDiasBorrado(1);
      expect(await servicio.purgarVencidas()).toBe(1);
    });

    it('al volver a la guardia se cancela el borrado automático', async () => {
      const id = await fichaCompleta();
      await servicio.archivar(id);
      await servicio.reactivar(id);
      expect((await servicio.leer(id))!.datos.archivadaEl).toBeNull();
      base.ahora = () => '2028-01-01T00:00:00.000Z';
      await servicio.cargar();
      expect(servicio.activas().length).toBe(1);
    });
  });

  describe('tareas y cierre de guardia (AMBO-255 y 259)', () => {
    it('agrega, marca y borra tareas', async () => {
      const r = await servicio.crear(datos());
      if (!r.ok) throw new Error('no creó');
      expect((await servicio.agregarTarea(r.registro.id, '25:00', 'x')).ok).toBe(false);
      await servicio.agregarTarea(r.registro.id, '10:00', 'Control de glucemia');
      await servicio.agregarTarea(r.registro.id, '08:00', 'Signos vitales');
      let tareas = (await servicio.leer(r.registro.id))!.datos.tareas!;
      expect(tareas.map((t) => t.hecha)).toEqual([false, false]);
      await servicio.alternarTarea(r.registro.id, tareas[0].id);
      tareas = (await servicio.leer(r.registro.id))!.datos.tareas!;
      expect(tareas[0].hecha).toBe(true);
      await servicio.borrarTarea(r.registro.id, tareas[1].id);
      expect((await servicio.leer(r.registro.id))!.datos.tareas!.length).toBe(1);
    });

    it('cierra la guardia archivando las activas', async () => {
      await servicio.crear(datos({ identificador: 'A' }));
      await servicio.crear(datos({ identificador: 'B' }));
      expect(await servicio.cerrarGuardia('archivar')).toBe(2);
      expect(servicio.activas()).toEqual([]);
      expect(servicio.archivadas().every((f) => !!f.datos.archivadaEl)).toBe(true);
    });

    it('cierra la guardia borrando solo las activas', async () => {
      const vieja = await servicio.crear(datos({ identificador: 'V' }));
      if (vieja.ok) await servicio.archivar(vieja.registro.id);
      await servicio.crear(datos({ identificador: 'A' }));
      expect(await servicio.cerrarGuardia('borrar')).toBe(1);
      expect(servicio.fichas().map((f) => f.datos.identificador)).toEqual(['V']);
    });
  });

  it('guarda la prioridad manual y las etiquetas (AMBO-260 y 262)', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    await servicio.cambiarPrioridad(r.registro.id, 'alta');
    await servicio.alternarEtiqueta(r.registro.id, 'Ayuno');
    await servicio.alternarEtiqueta(r.registro.id, 'Aislamiento');
    let f = (await servicio.leer(r.registro.id))!.datos;
    expect(f.prioridad).toBe('alta');
    expect(f.etiquetas).toEqual(['Ayuno', 'Aislamiento']);
    await servicio.alternarEtiqueta(r.registro.id, 'Ayuno');
    await servicio.quitarEtiquetaDeTodas('Aislamiento');
    await servicio.cambiarPrioridad(r.registro.id, null);
    f = (await servicio.leer(r.registro.id))!.datos;
    expect(f.etiquetas).toEqual([]);
    expect(f.prioridad).toBeNull();
  });

  it('guarda heridas con su evolución, sin fotos (AMBO-263)', async () => {
    const r = await servicio.crear(datos());
    if (!r.ok) throw new Error('no creó');
    expect((await servicio.agregarHerida(r.registro.id, '', 'Quirúrgica')).ok).toBe(false);
    await servicio.agregarHerida(r.registro.id, 'Sacro', 'Por presión');
    const heridaId = (await servicio.leer(r.registro.id))!.datos.heridas![0].id;
    expect((await servicio.agregarControlHerida(r.registro.id, heridaId, controlVacio())).ok).toBe(false);
    await servicio.agregarControlHerida(r.registro.id, heridaId, { ...controlVacio(), largo: 3, ancho: 2, estadio: 'Estadio 2' });
    const h = (await servicio.leer(r.registro.id))!.datos.heridas![0];
    expect(h.controles).toEqual([expect.objectContaining({ largo: 3, ancho: 2, estadio: 'Estadio 2' })]);
    expect(JSON.stringify(h)).not.toMatch(/foto|imagen|base64/i);
    await servicio.borrarHerida(r.registro.id, heridaId);
    expect((await servicio.leer(r.registro.id))!.datos.heridas).toEqual([]);
  });
});
