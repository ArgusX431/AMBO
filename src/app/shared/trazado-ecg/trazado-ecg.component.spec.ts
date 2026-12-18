import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { TrazadoEcgComponent } from './trazado-ecg.component';
import { RITMOS_ECG } from '../../core/modelos/ecg';

function dibujar(id: string, rotulos = true) {
  const fixture = TestBed.createComponent(TrazadoEcgComponent);
  fixture.componentRef.setInput('ritmo', RITMOS_ECG.find((r) => r.id === id)!);
  fixture.componentRef.setInput('rotulos', rotulos);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('TrazadoEcgComponent (AMBO-291)', () => {
  it('dibuja en vectorial: SVG con papel, calibración, línea y escala de 1 s', () => {
    const el = dibujar('sinusal');
    const svg = el.querySelector('svg.trazado-ecg')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 630 140');
    expect(el.querySelector('path.calibracion')).toBeTruthy();
    expect(el.querySelector('polyline.linea')?.getAttribute('points')?.split(' ').length).toBe(1200);
    expect(el.querySelector('.escala text')?.textContent).toBe('1 s');
  });

  it('rotula P, QRS y T en el ritmo sinusal y se pueden ocultar', () => {
    expect(dibujar('sinusal').querySelectorAll('.rotulo').length).toBe(3);
    expect(dibujar('sinusal', false).querySelectorAll('.rotulo').length).toBe(0);
  });

  it('no rotula donde no hay ondas P reconocibles', () => {
    expect(dibujar('fibrilacion-ventricular').querySelectorAll('.rotulo').length).toBe(0);
    expect(dibujar('fibrilacion-auricular').querySelectorAll('.rotulo').length).toBe(0);
  });

  it('tiene una descripción accesible con el nombre del ritmo', () => {
    const svg = dibujar('asistolia').querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toContain('Asistolia');
    expect(svg.querySelector('title')?.textContent).toContain('Asistolia');
  });
});
