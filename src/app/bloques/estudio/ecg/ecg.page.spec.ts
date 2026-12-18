import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EcgPage } from './ecg.page';
import { RITMOS_ECG } from '../../../core/modelos/ecg';

function abrir() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(EcgPage);
  fixture.detectChanges();
  return fixture;
}

describe('EcgPage (AMBO-290)', () => {
  it('muestra cada ritmo con su trazado dibujado', () => {
    const el: HTMLElement = abrir().nativeElement;
    expect(el.querySelectorAll('.ritmo').length).toBe(RITMOS_ECG.length);
    expect(el.querySelectorAll('svg.trazado-ecg polyline').length).toBe(RITMOS_ECG.length);
    expect(el.querySelector('svg.trazado-ecg polyline')?.getAttribute('points')?.length).toBeGreaterThan(100);
  });

  it('aclara que no interpreta ECG de pacientes y cita la fuente', () => {
    const el: HTMLElement = abrir().nativeElement;
    expect(el.textContent).toContain('no interpreta ECG de pacientes');
    expect(el.querySelectorAll('.enlace-fuente').length).toBe(2);
  });

  it('filtra por grupo', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    Array.from(el.querySelectorAll<HTMLElement>('.grupo-chip')).find((c) => c.textContent?.trim() === 'Paro')!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.ritmo').length).toBe(2);
    expect(el.querySelectorAll('.urgente').length).toBe(2);
  });

  it('cada ritmo indica su fuente', () => {
    const el: HTMLElement = abrir().nativeElement;
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.fuente-ritmo'));
    expect(links.length).toBe(RITMOS_ECG.length);
    expect(links.every((a) => a.getAttribute('href')?.startsWith('https://litfl.com/'))).toBe(true);
  });
});
