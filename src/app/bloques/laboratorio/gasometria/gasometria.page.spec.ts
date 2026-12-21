import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GasometriaPage } from './gasometria.page';

describe('GasometriaPage (AMBO-174 y 175)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const escribir = (el: HTMLElement, id: string, valor: string) =>
    el.querySelector(`.campo-${id}`)!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: valor } }));

  it('muestra los valores de referencia con su fuente', () => {
    const fixture = TestBed.createComponent(GasometriaPage);
    fixture.detectChanges();
    const filas = fixture.nativeElement.querySelectorAll('.valor-referencia');
    expect(filas.length).toBe(5);
    expect(filas[0].textContent).toContain('7,35 a 7,45');
    expect(filas[4].textContent).toContain('-2 a +2');
    expect(filas[0].querySelector('a')?.getAttribute('href')).toContain('https://');
  });

  it('interpreta con coma decimal', () => {
    const fixture = TestBed.createComponent(GasometriaPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    escribir(el, 'ph', '7,30');
    escribir(el, 'paco2', '50');
    escribir(el, 'hco3', '24');
    (el.querySelector('#interpretar') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('#trastorno')?.textContent).toBe('Acidosis respiratoria');
    expect(el.querySelectorAll('.paso').length).toBeGreaterThanOrEqual(5);
  });

  it('pide los datos que faltan', () => {
    const fixture = TestBed.createComponent(GasometriaPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    escribir(el, 'ph', 'siete');
    (el.querySelector('#interpretar') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.problema')?.textContent).toContain('solo números');
  });
});
