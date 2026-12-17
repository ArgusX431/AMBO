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
});
