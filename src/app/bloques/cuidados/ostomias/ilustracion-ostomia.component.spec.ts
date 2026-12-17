import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DibujoOstomia, IlustracionOstomiaComponent } from './ilustracion-ostomia.component';

function dibujar(dibujo: DibujoOstomia): HTMLElement {
  const fixture = TestBed.createComponent(IlustracionOstomiaComponent);
  fixture.componentRef.setInput('dibujo', dibujo);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('IlustracionOstomiaComponent (AMBO-158)', () => {
  it('el abdomen ubica colostomía, ileostomía, urostomía y gastrostomía', () => {
    const el = dibujar('abdomen');
    for (const t of ['Colostomía', 'Ileostomía', 'Urostomía', 'Gastrostomía']) expect(el.textContent).toContain(t);
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('izquierda del paciente');
  });

  it('el estoma muestra la placa recortada con margen', () => {
    const el = dibujar('estoma');
    expect(el.textContent).toContain('1-2 mm');
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('recortada');
  });

  it('la traqueostomía señala cánula, cuff y fijación', () => {
    const el = dibujar('traqueostomia');
    for (const t of ['cánula externa', 'cuff', 'fijación']) expect(el.textContent).toContain(t);
    expect(el.querySelector('svg')?.getAttribute('role')).toBe('img');
  });
});
