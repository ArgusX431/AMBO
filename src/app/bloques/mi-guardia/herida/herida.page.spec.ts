import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { HeridaPage } from './herida.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { COLECCION_PACIENTES, PacientesService } from '../../../core/servicios/pacientes.service';
import { FichaPaciente, datosVacios } from '../../../core/modelos/paciente';
import { controlVacio } from '../../../core/modelos/herida';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('HeridaPage (AMBO-263)', () => {
  let base: DatosLocalesFalso;

  beforeEach(async () => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'x', heridaId: 'h' }) } } },
      ],
    });
    const ficha: FichaPaciente = {
      ...datosVacios(),
      identificador: 'JP',
      sector: 'UTI',
      cama: '4',
      estado: 'activa',
      registro: [],
      heridas: [
        {
          id: 'h',
          ubicacion: 'Sacro',
          tipo: 'Por presión',
          creada: '2026-12-01T08:00:00',
          controles: [
            { ...controlVacio(), id: 'c1', fecha: '2026-12-01T08:00:00', largo: 4, ancho: 2.5 },
            { ...controlVacio(), id: 'c2', fecha: '2026-12-08T08:00:00', largo: 3, ancho: 2, tejidos: ['Granulación'] },
          ],
        },
      ],
    };
    await base.crear(COLECCION_PACIENTES, 'x', ficha);
  });

  async function crear() {
    const fixture = TestBed.createComponent(HeridaPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('muestra la evolución por fecha, la más reciente arriba, con el cambio', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#titulo-herida')?.textContent).toBe('Sacro');
    const medidas = Array.from(el.querySelectorAll('.control-herida .medidas')).map((m) => m.textContent?.replace(/\s+/g, ' ').trim());
    expect(medidas).toEqual(['3 × 2 cm (−4 cm²)', '4 × 2,5 cm']);
    expect(el.querySelector('.control-herida')?.textContent).toContain('Lecho: Granulación');
  });

  it('no tiene ningún campo de foto', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('input[type="file"], img')).toBeNull();
    expect(el.textContent).toContain('sin fotos');
  });

  it('guarda un control nuevo con medidas escritas con coma', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('.medida-largo')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: '2,5' } }));
    el.querySelector('.medida-ancho')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: '2' } }));
    el.querySelector('.estadio')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'Estadio 2' } }));
    fixture.detectChanges();
    (el.querySelector('#guardar-control') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    const h = (await TestBed.inject(PacientesService).leer('x'))!.datos.heridas![0];
    expect(h.controles.length).toBe(3);
    expect(h.controles[2]).toEqual(expect.objectContaining({ largo: 2.5, ancho: 2, estadio: 'Estadio 2' }));
    expect(el.querySelectorAll('.control-herida').length).toBe(3);
  });

  it('avisa si una medida no es un número', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('.medida-largo')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'tres' } }));
    (el.querySelector('#guardar-control') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('.problema')?.textContent).toContain('largo');
  });

  it('borra la herida con dos toques', async () => {
    const fixture = await crear();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#borrar-herida') as HTMLElement).click();
    fixture.detectChanges();
    (el.querySelector('#borrar-herida') as HTMLElement).click();
    await esperar();
    expect((await TestBed.inject(PacientesService).leer('x'))!.datos.heridas).toEqual([]);
    expect(navegar).toHaveBeenCalledWith(['/mi-guardia/ficha', 'x'], { replaceUrl: true });
  });
});
