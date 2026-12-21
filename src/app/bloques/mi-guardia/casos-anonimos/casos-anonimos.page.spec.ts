import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CasosAnonimosPage } from './casos-anonimos.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { COLECCION_CASOS_ANONIMOS } from '../../../core/servicios/pacientes.service';
import { CasoAnonimo, seccionesVacias } from '../../../core/modelos/paciente';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('CasosAnonimosPage (AMBO-250)', () => {
  let base: DatosLocalesFalso;

  beforeEach(async () => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DatosLocalesService, useValue: base }] });
    const caso: CasoAnonimo = {
      edad: 70,
      unidadEdad: 'años',
      sexo: 'M',
      sector: 'UTI',
      secciones: { ...seccionesVacias(), alergias: 'Penicilina' },
      registro: [{ minutos: 0, texto: 'Ingresa' }, { minutos: 150, texto: 'Control' }],
      escalas: [],
      balances: [],
    };
    await base.crear(COLECCION_CASOS_ANONIMOS, 'c1', caso);
  });

  async function crear() {
    const fixture = TestBed.createComponent(CasosAnonimosPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el caso con tiempos relativos', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('.caso')?.textContent).toContain('UTI · 70 años · M');
    expect(Array.from(el.querySelectorAll('.nota-caso')).map((n) => n.textContent?.trim())).toEqual(['+0 min · Ingresa', '+2 h 30 min · Control']);
  });

  it('borra un caso', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('.borrar-caso') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#sin-casos')).toBeTruthy();
    expect(base.cantidad(COLECCION_CASOS_ANONIMOS)).toBe(0);
  });
});
