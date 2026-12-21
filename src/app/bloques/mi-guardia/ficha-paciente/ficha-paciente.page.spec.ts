import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { FichaPacientePage } from './ficha-paciente.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { COLECCION_PACIENTES, PacientesService } from '../../../core/servicios/pacientes.service';
import { FichaPaciente, datosVacios } from '../../../core/modelos/paciente';

/** Deja correr las promesas pendientes (la base falsa responde enseguida). */
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('FichaPacientePage (AMBO-248, 249 y 253)', () => {
  let base: DatosLocalesFalso;

  beforeEach(async () => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'x' }) } } },
      ],
    });
    const ficha: FichaPaciente = {
      ...datosVacios(),
      identificador: 'JP',
      sector: 'UTI',
      cama: '4',
      edad: 70,
      sexo: 'M',
      estado: 'activa',
      registro: [
        { id: 'n2', fecha: '2026-12-21T10:00:00.000Z', texto: 'Segunda' },
        { id: 'n1', fecha: '2026-12-21T08:00:00.000Z', texto: 'Primera' },
      ],
    };
    ficha.secciones.alergias = 'Penicilina';
    await base.crear(COLECCION_PACIENTES, 'x', ficha);
  });

  async function crear() {
    const fixture = TestBed.createComponent(FichaPacientePage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el identificador mínimo y solo las secciones con texto', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#identificador')?.textContent).toBe('JP');
    expect(el.querySelector('#ubicacion')?.textContent).toContain('UTI · cama 4 · 70 años · M');
    expect(el.querySelectorAll('.seccion').length).toBe(1);
    expect(el.querySelector('.seccion-alergias')?.textContent).toContain('Penicilina');
  });

  it('ordena el registro por hora (AMBO-253)', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(Array.from(el.querySelectorAll('.texto-nota')).map((n) => n.textContent)).toEqual(['Primera', 'Segunda']);
  });

  it('agrega una nota con la hora de ahora', async () => {
    const fixture = await crear();
    base.ahora = () => '2026-12-21T11:00:00.000Z';
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#nueva-nota')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'Tercera' } }));
    fixture.detectChanges();
    (el.querySelector('#agregar-nota') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(Array.from(el.querySelectorAll('.texto-nota')).map((n) => n.textContent)).toEqual(['Primera', 'Segunda', 'Tercera']);
  });

  it('archiva y vuelve a la guardia (AMBO-249)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#archivar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#aviso-archivada')).toBeTruthy();
    expect(TestBed.inject(PacientesService).activas()).toEqual([]);
    (el.querySelector('#archivar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#aviso-archivada')).toBeNull();
  });

  it('borra con dos toques', async () => {
    const fixture = await crear();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#borrar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#borrar-ficha')?.textContent).toContain('Tocá de nuevo');
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(1);
    (el.querySelector('#borrar-ficha') as HTMLElement).click();
    await esperar();
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
    expect(navegar).toHaveBeenCalledWith(['/mi-guardia'], { replaceUrl: true });
  });
});
