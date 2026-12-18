import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CasosEcgPage } from './casos-ecg.page';
import { CASOS_ECG } from '../../../../core/modelos/ecg-casos';
import { RITMOS_ECG } from '../../../../core/modelos/ecg';

function abrir() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(CasosEcgPage);
  fixture.detectChanges();
  return fixture;
}

const nombre = (id: string) => RITMOS_ECG.find((r) => r.id === id)!.nombre;
const boton = (el: HTMLElement, texto: string) =>
  Array.from(el.querySelectorAll<HTMLElement>('.opcion')).find((b) => b.textContent?.trim() === texto)!;

describe('CasosEcgPage (AMBO-293)', () => {
  it('la explicación aparece recién al responder', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#explicacion')).toBeNull();
    expect(el.querySelectorAll('.opcion').length).toBe(4);
    boton(el, nombre(CASOS_ECG[0].ritmo)).click();
    fixture.detectChanges();
    expect(el.querySelector('#explicacion')?.textContent).toContain('¡Bien!');
    expect(el.querySelector('#explicacion')?.textContent).toContain(CASOS_ECG[0].porQue);
    expect(el.querySelector('.fuente-caso a')?.getAttribute('href')).toMatch(/^https:\/\/litfl\.com\//);
  });

  it('si se equivoca, igual explica cuál era', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    const incorrecta = CASOS_ECG[0].opciones.find((o) => o !== CASOS_ECG[0].ritmo)!;
    boton(el, nombre(incorrecta)).click();
    fixture.detectChanges();
    expect(el.querySelector('#explicacion')?.textContent).toContain(`No es ese. Es ${nombre(CASOS_ECG[0].ritmo)}`);
  });

  it('recorre todos los casos y muestra el resultado', () => {
    const fixture = abrir();
    const el: HTMLElement = fixture.nativeElement;
    for (const c of CASOS_ECG) {
      boton(el, nombre(c.ritmo)).click();
      fixture.detectChanges();
      (el.querySelector('#siguiente-caso') as HTMLElement).click();
      fixture.detectChanges();
    }
    expect(el.querySelector('#resultado-final')?.textContent).toContain(`Acertaste ${CASOS_ECG.length} de ${CASOS_ECG.length}`);
    (el.querySelector('#reiniciar') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.numero-caso')?.textContent).toContain('Caso 1');
  });
});
