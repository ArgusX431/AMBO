import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GuiaEcgPage } from './guia-ecg.page';
import { PASOS_GUIA_ECG } from '../../../../core/modelos/ecg-guia';

function abrir() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(GuiaEcgPage);
  fixture.detectChanges();
  return fixture;
}

describe('GuiaEcgPage (AMBO-292)', () => {
  it('muestra cada paso con su ejemplo dibujado', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    for (let i = 0; i < PASOS_GUIA_ECG.length; i++) {
      expect(el.querySelector('.titulo-paso')?.textContent).toBe(PASOS_GUIA_ECG[i].titulo);
      expect(el.querySelector('app-trazado-ecg svg polyline')).toBeTruthy();
      expect(el.querySelector('.en-el-ejemplo')?.textContent).toBe(PASOS_GUIA_ECG[i].enElEjemplo);
      (el.querySelector('#paso-siguiente') as HTMLElement).click();
      fixture.detectChanges();
    }
    expect(el.querySelector('.numero-paso')?.textContent).toContain(`Paso ${PASOS_GUIA_ECG.length} de ${PASOS_GUIA_ECG.length}`);
    expect(el.querySelectorAll('.enlace-fuente').length).toBe(2);
  });

  it('el botón Anterior vuelve un paso', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#paso-siguiente') as HTMLElement).click();
    fixture.detectChanges();
    (el.querySelector('#paso-anterior') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.titulo-paso')?.textContent).toBe(PASOS_GUIA_ECG[0].titulo);
  });
});
