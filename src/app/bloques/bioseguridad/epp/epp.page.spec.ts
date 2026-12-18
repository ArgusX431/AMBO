import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EppPage, PASOS_EPP } from './epp.page';
import checklists from '../../../../assets/checklists/checklists.json';

describe('EppPage (AMBO-224)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function abrir() {
    const fixture = TestBed.createComponent(EppPage);
    fixture.detectChanges();
    return fixture;
  }

  it('arranca mostrando la colocación, con sus pasos numerados', () => {
    const el = abrir().nativeElement as HTMLElement;
    const pasos = el.querySelectorAll('.paso-epp');
    expect(pasos.length).toBe(PASOS_EPP.colocacion.length);
    expect(pasos[0].textContent).toContain('Higiene de manos');
    expect(pasos[1].textContent).toContain('Camisolín');
  });

  it('muestra el retiro por separado, empezando por los guantes', () => {
    const fixture = abrir();
    fixture.componentInstance.elegir('retiro');
    fixture.detectChanges();
    const pasos = (fixture.nativeElement as HTMLElement).querySelectorAll('.paso-epp');
    expect(pasos.length).toBe(PASOS_EPP.retiro.length);
    expect(pasos[0].textContent).toContain('Guantes');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Lo más contaminado primero');
  });

  it('sigue el mismo orden que el paso a paso para tildar', () => {
    const lista = (checklists as { checklists: { id: string; secciones: { items: { id: string }[] }[] }[] }).checklists.find((l) => l.id === 'proc-epp')!;
    expect(PASOS_EPP.colocacion.map((p) => p.item)).toEqual(lista.secciones[0].items.map((i) => i.id));
    expect(PASOS_EPP.retiro.map((p) => p.item)).toEqual(lista.secciones[1].items.map((i) => i.id));
  });

  it('dice qué usar según el aislamiento y enlaza al paso a paso', () => {
    const el = abrir().nativeElement as HTMLElement;
    expect(el.querySelectorAll('.aislamiento-epp').length).toBe(4);
    expect(el.querySelector('.segun-aislamiento')?.textContent).toContain('N95');
    expect(el.querySelector('.ir-checklist')).not.toBeNull();
  });

  it('cada paso tiene su dibujo con descripción para lectores de pantalla (AMBO-225)', () => {
    const svgs = Array.from((abrir().nativeElement as HTMLElement).querySelectorAll('.paso-epp app-ilustracion-epp svg'));
    expect(svgs.length).toBe(PASOS_EPP.colocacion.length);
    for (const svg of svgs) {
      expect(svg.getAttribute('role')).toBe('img');
      expect((svg.getAttribute('aria-label') ?? '').length).toBeGreaterThan(30);
    }
  });
});
