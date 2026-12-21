import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MiGuardiaPage } from './mi-guardia.page';
import { DatosLocalesService } from '../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../core/datos/datos-locales-falso';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { datosVacios } from '../../core/modelos/paciente';
import { NOTIFICADOR } from '../../core/servicios/recordatorios.service';
import { BalanceService } from '../../core/servicios/balance.service';


/** Deja correr las promesas pendientes (la base falsa responde enseguida). */
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('MiGuardiaPage (AMBO-254)', () => {
  let base: DatosLocalesFalso;
  let avisos: string[];

  beforeEach(() => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    avisos = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: NOTIFICADOR, useValue: { avisar: async (t: string) => void avisos.push(t) } },
      ],
    });
  });

  async function crear() {
    const fixture = TestBed.createComponent(MiGuardiaPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('en el navegador avisa que hace falta la app instalada', async () => {
    base.disponible = false;
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#sin-base')?.textContent).toContain('app instalada');
    expect(el.querySelector('#nueva-ficha')).toBeNull();
  });

  it('muestra los pacientes a cargo con su identificador mínimo', async () => {
    const pacientes = TestBed.inject(PacientesService);
    await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4', edad: 70, sexo: 'M' });
    const archivada = await pacientes.crear({ ...datosVacios(), identificador: 'AG', sector: 'UTI', cama: '5' });
    if (archivada.ok) await pacientes.archivar(archivada.registro.id);
    const el: HTMLElement = (await crear()).nativeElement;
    const filas = el.querySelectorAll('.paciente');
    expect(filas.length).toBe(1);
    expect(filas[0].textContent).toContain('JP');
    expect(filas[0].textContent).toContain('UTI · cama 4');
    expect(filas[0].textContent).toContain('70 años · M');
    expect(el.querySelector('#ver-archivadas')?.textContent).toContain('Archivadas (1)');
  });

  it('muestra las archivadas al cambiar de vista (AMBO-249)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'AG', sector: 'UTI', cama: '5' });
    if (r.ok) await pacientes.archivar(r.registro.id);
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#lista-vacia')?.textContent).toContain('No tenés pacientes');
    el.querySelector('ion-segment')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'archivadas' } }));
    fixture.detectChanges();
    expect(el.querySelector('.paciente')?.textContent).toContain('AG');
  });

  it('muestra las tareas de toda la guardia por hora y el recordatorio sin datos (AMBO-255 y 256)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const a = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    const b = await pacientes.crear({ ...datosVacios(), identificador: 'AG', sector: 'UTI', cama: '5' });
    if (!a.ok || !b.ok) throw new Error('no creó');
    await pacientes.agregarTarea(a.registro.id, '12:00', 'Curación');
    await pacientes.agregarTarea(b.registro.id, '08:00', 'Signos vitales');
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#recordatorio')?.textContent?.trim()).toBe('Tenés 2 tareas pendientes');
    expect(avisos).toEqual(['Tenés 2 tareas pendientes']);
    el.querySelector('ion-segment')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'tareas' } }));
    fixture.detectChanges();
    expect(Array.from(el.querySelectorAll('.hora-tarea')).map((h) => h.textContent)).toEqual(['08:00', '12:00']);
    el.querySelector('.tarea ion-checkbox')!.dispatchEvent(new CustomEvent('ionChange', { detail: { checked: true } }));
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#recordatorio')?.textContent?.trim()).toBe('Tenés 1 tarea pendiente');
    expect(el.querySelector('.tarea.hecha')).toBeTruthy();
  });

  it('cierra la guardia con confirmación (AMBO-259)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    const balance = TestBed.inject(BalanceService);
    balance.agregar('ingreso', 'oral', '200');
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#cierre-guardia ion-segment')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'archivar' } }));
    fixture.detectChanges();
    (el.querySelector('#cerrar-guardia') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#cerrar-guardia')?.textContent).toContain('Tocá de nuevo para archivar 1 ficha');
    expect(pacientes.activas().length).toBe(1);
    (el.querySelector('#cerrar-guardia') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(pacientes.activas()).toEqual([]);
    expect(balance.movimientos()).toEqual([]);
    expect(el.querySelector('#mensaje-cierre')?.textContent).toContain('1 ficha archivada');
  });

  it('muestra la prioridad y filtra por prioridad (AMBO-260 y 261)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const a = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    await pacientes.crear({ ...datosVacios(), identificador: 'AG', sector: 'UTI', cama: '5' });
    if (a.ok) await pacientes.cambiarPrioridad(a.registro.id, 'alta');
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.prioridad[data-prioridad="alta"]')?.textContent?.trim()).toBe('Alta');
    el.querySelector('#filtro-prioridad')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'alta' } }));
    fixture.detectChanges();
    expect(Array.from(el.querySelectorAll('.paciente h2')).map((h) => h.textContent?.trim().split(/\s+/)[0])).toEqual(['JP']);
    (el.querySelector('#limpiar-filtros') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.paciente').length).toBe(2);
  });
});
