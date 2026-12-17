import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DibujoVia, IlustracionViaComponent } from './ilustracion-via.component';

function dibujar(dibujo: DibujoVia): HTMLElement {
  const fixture = TestBed.createComponent(IlustracionViaComponent);
  fixture.componentRef.setInput('dibujo', dibujo);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('IlustracionViaComponent (AMBO-129)', () => {
  it('los sitios marcan intramuscular y subcutánea, con referencias y descripción', () => {
    const el = dibujar('sitios');
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('aria-label')).toContain('ventroglúteo');
    expect(svg.querySelectorAll('circle[fill="#d32f2f"]').length).toBeGreaterThan(0);
    expect(svg.querySelectorAll('circle[fill="#1e88e5"]').length).toBeGreaterThan(0);
    expect(el.querySelector('.referencias')?.textContent).toContain('Subcutánea');
  });

  it('los ángulos muestran las cuatro vías sobre las capas de la piel', () => {
    const el = dibujar('angulos');
    expect(el.querySelectorAll('.aguja').length).toBe(4);
    const texto = el.textContent ?? '';
    for (const t of ['ID', 'EV', 'SC', 'IM', '90°', 'Hipodermis']) expect(texto).toContain(t);
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('90 grados');
  });
});
