import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { IlustracionLppComponent, PROFUNDIDAD_LPP } from './ilustracion-lpp.component';
import { DibujoLpp } from '../../../core/modelos/estadio-lpp.model';

function dibujar(dibujo: DibujoLpp): SVGElement {
  const fixture = TestBed.createComponent(IlustracionLppComponent);
  fixture.componentRef.setInput('dibujo', dibujo);
  fixture.componentRef.setInput('titulo', 'Prueba');
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGElement;
}

describe('IlustracionLppComponent (AMBO-162)', () => {
  it('dibuja las cinco capas siempre', () => {
    expect(dibujar('estadio-3').querySelectorAll('rect.capa').length).toBe(5);
  });

  it('cada estadio numerado llega más profundo que el anterior', () => {
    const orden: DibujoLpp[] = ['estadio-1', 'estadio-2', 'estadio-3', 'estadio-4'];
    const fondos = orden.map((d) => PROFUNDIDAD_LPP[d]);
    expect([...fondos].sort((a, b) => a - b)).toEqual(fondos);
    expect(new Set(fondos).size).toBe(4);
  });

  it('el estadio 1 y la lesión de tejidos profundos no tienen hueco', () => {
    expect(dibujar('estadio-1').querySelector('.hueco')).toBeNull();
    expect(dibujar('tejidos-profundos').querySelector('.hueco')).toBeNull();
    expect(dibujar('estadio-2').querySelector('.hueco')).not.toBeNull();
  });

  it('el no estadificable tapa el hueco con escara', () => {
    expect(dibujar('no-estadificable').querySelector('.cubierta')).not.toBeNull();
  });

  it('describe el dibujo para lectores de pantalla', () => {
    expect(dibujar('estadio-4').getAttribute('aria-label')).toContain('hueso');
    expect(dibujar('estadio-2').getAttribute('aria-label')).toContain('dermis');
    expect(dibujar('estadio-2').getAttribute('aria-label')).not.toContain('grasa');
  });
});
