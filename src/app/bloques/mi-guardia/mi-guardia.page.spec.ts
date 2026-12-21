import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MiGuardiaPage } from './mi-guardia.page';
import { DatosLocalesService } from '../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../core/datos/datos-locales-falso';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { datosVacios } from '../../core/modelos/paciente';


/** Deja correr las promesas pendientes (la base falsa responde enseguida). */
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('MiGuardiaPage (AMBO-254)', () => {
  let base: DatosLocalesFalso;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DatosLocalesService, useValue: base }] });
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
});
