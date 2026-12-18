import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChecklistComponent } from './checklist.component';
import { Checklist } from '../../core/modelos/checklist.model';

const LISTA: Checklist = {
  id: 'prueba',
  titulo: 'Lista de prueba',
  modulo: 'emergencias',
  descripcion: '',
  secciones: [
    { titulo: 'Sección 1', items: [{ id: 'a', texto: 'Ítem A' }, { id: 'b', texto: 'Ítem B', ayuda: 'Ayuda B' }] },
    { titulo: 'Sección 2', items: [{ id: 'c', texto: 'Ítem C' }] },
  ],
  notas: [],
  fuente: 'Fuente',
  autor: 'Test',
  revisor: null,
  fecha: '2026-12-01',
  version: 1,
};

describe('ChecklistComponent', () => {
  let fixture: ComponentFixture<ChecklistComponent>;
  let componente: ChecklistComponent;
  const avance = () => (fixture.nativeElement.querySelector('.avance') as HTMLElement).textContent ?? '';

  beforeEach(() => {
    localStorage.clear();
    fixture = TestBed.createComponent(ChecklistComponent);
    componente = fixture.componentInstance;
    fixture.componentRef.setInput('checklist', LISTA);
    fixture.detectChanges();
  });

  it('muestra las secciones y todos los ítems', () => {
    expect(fixture.nativeElement.querySelectorAll('.seccion').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.item-control').length).toBe(3);
    expect(avance()).toContain('0');
    expect(avance()).toContain('de 3');
  });

  it('cuenta los ítems tildados y avisa cuando el control está completo', () => {
    componente.alternar('a');
    componente.alternar('b');
    fixture.detectChanges();
    expect(avance()).not.toContain('Control completo');
    componente.alternar('c');
    fixture.detectChanges();
    expect(avance()).toContain('Control completo');
  });

  it('reiniciar destilda todo', () => {
    componente.alternar('a');
    componente.reiniciar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.avance strong').textContent).toBe('0');
  });

  it('en un procedimiento paso a paso numera los pasos de corrido y cambia los textos (AMBO-149)', () => {
    fixture.componentRef.setInput('checklist', { ...LISTA, id: 'procedimiento', pasoAPaso: true });
    fixture.detectChanges();
    const numeros = Array.from(fixture.nativeElement.querySelectorAll('.paso')).map((p) => (p as HTMLElement).textContent?.trim());
    expect(numeros).toEqual(['1.', '2.', '3.']);
    expect(avance()).toContain('Pasos hechos');
    for (const id of ['a', 'b', 'c']) componente.alternar(id);
    fixture.detectChanges();
    expect(avance()).toContain('Procedimiento completo');
    expect((fixture.nativeElement.querySelector('.reiniciar') as HTMLElement).textContent).toContain('Empezar de nuevo');
    componente.reiniciar();
    fixture.detectChanges();
    expect(avance()).toContain('0');
  });

  it('las listas comunes no llevan número de paso', () => {
    expect(fixture.nativeElement.querySelectorAll('.paso').length).toBe(0);
  });

  describe('por fases (AMBO-220)', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('checklist', { ...LISTA, id: 'fases', porFases: true });
      fixture.detectChanges();
    });

    it('muestra el avance de cada fase y un botón para reiniciarla', () => {
      expect(fixture.nativeElement.querySelectorAll('.avance-fase').length).toBe(2);
      expect(fixture.nativeElement.querySelectorAll('.reiniciar-fase').length).toBe(2);
    });

    it('reiniciar una fase no toca las otras', () => {
      componente.alternar('a');
      componente.alternar('b');
      componente.alternar('c');
      fixture.detectChanges();
      expect((fixture.nativeElement.querySelectorAll('.avance-fase')[0] as HTMLElement).textContent).toContain('Fase completa');
      componente.reiniciarFase(LISTA.secciones[0]);
      fixture.detectChanges();
      const fases = fixture.nativeElement.querySelectorAll('.avance-fase');
      expect((fases[0] as HTMLElement).textContent).toContain('0 de 2');
      expect((fases[1] as HTMLElement).textContent).toContain('1 de 1');
    });
  });

  it('las listas comunes no muestran el avance por fase', () => {
    expect(fixture.nativeElement.querySelector('.avance-fase')).toBeNull();
    expect(fixture.nativeElement.querySelector('.reiniciar-fase')).toBeNull();
  });
});
