import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { CopiaSeguridadService, RECARGAR_APP } from './copia-seguridad.service';
import { ENTREGADOR } from './archivos.service';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { DatosLocalesFalso } from '../datos/datos-locales-falso';

describe('CopiaSeguridadService (AMBO-285 a 287)', () => {
  let base: DatosLocalesFalso;
  let archivo: { nombre: string; texto: string } | null;

  beforeEach(async () => {
    localStorage.clear();
    archivo = null;
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        { provide: DatosLocalesService, useValue: base },
        { provide: RECARGAR_APP, useValue: () => undefined },
        {
          provide: ENTREGADOR,
          useValue: {
            entregar: async (nombre: string, bytes: Uint8Array) => {
              archivo = { nombre, texto: new TextDecoder().decode(bytes) };
              return 'descargado';
            },
          },
        },
      ],
    });
    await base.crear('pacientes', 'p1', { identificador: 'secreto-del-paciente' });
    await base.crear('pae', 'a1', { items: [] });
    localStorage.setItem('ambo.letra', 'grande');
    localStorage.setItem('otra-app', 'no tocar');
  });

  it('exporta todo cifrado y lo restaura en otro teléfono', async () => {
    const servicio = TestBed.inject(CopiaSeguridadService);
    await servicio.exportar('clave-segura', new Date('2026-12-21T10:00:00Z'));
    expect(archivo!.nombre).toBe('ambo-copia-2026-12-21.ambo');
    expect(archivo!.texto).not.toContain('secreto-del-paciente');

    // "Teléfono nuevo": base vacía y sin ajustes.
    await base.borrarTodo();
    localStorage.clear();
    expect(await servicio.importar(archivo!.texto, 'clave-segura')).toBe(2);
    expect((await base.leer<{ identificador: string }>('pacientes', 'p1'))!.datos.identificador).toBe('secreto-del-paciente');
    expect(localStorage.getItem('ambo.letra')).toBe('grande');
  }, 30000);

  it('no restaura con otra contraseña y no toca lo que hay', async () => {
    const servicio = TestBed.inject(CopiaSeguridadService);
    await servicio.exportar('clave-segura');
    await expect(servicio.importar(archivo!.texto, 'equivocada')).rejects.toThrow('contraseña');
    expect(base.total()).toBe(2);
  }, 30000);

  it('borra todos los datos y ajustes de Ambo, y nada más', async () => {
    await TestBed.inject(CopiaSeguridadService).borrarTodo();
    expect(base.total()).toBe(0);
    expect(localStorage.getItem('ambo.letra')).toBeNull();
    expect(localStorage.getItem('otra-app')).toBe('no tocar');
  });
});
