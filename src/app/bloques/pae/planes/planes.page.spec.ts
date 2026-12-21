import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PlanesPage } from './planes.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { COLECCION_PAE, PaeService } from '../../../core/servicios/pae.service';
import { datosVacios } from '../../../core/modelos/paciente';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('PlanesPage (AMBO-276)', () => {
  let base: DatosLocalesFalso;

  beforeEach(() => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DatosLocalesService, useValue: base }] });
  });

  async function crear() {
    const fixture = TestBed.createComponent(PlanesPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('crea un PAE desde una ficha y lo abre', async () => {
    const r = await TestBed.inject(PacientesService).crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    if (!r.ok) throw new Error('no creó');
    const fixture = await crear();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#elegir-ficha')?.textContent).toContain('JP · UTI 4');
    el.querySelector('#elegir-ficha')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: r.registro.id } }));
    (el.querySelector('#crear-pae') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(base.cantidad(COLECCION_PAE)).toBe(1);
    const [p] = TestBed.inject(PaeService).planes();
    expect(p.datos.fichaId).toBe(r.registro.id);
    expect(navegar).toHaveBeenCalledWith(['/pae/plan', p.id]);
    expect(el.querySelector('.pae')?.textContent).toContain('JP · sin diagnósticos');
  });
});
