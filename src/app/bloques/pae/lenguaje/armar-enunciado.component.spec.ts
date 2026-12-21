import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ArmarEnunciadoComponent } from './armar-enunciado.component';
import { PROBLEMAS_OMAHA } from '../../../core/modelos/omaha';

function crear() {
  const fixture = TestBed.createComponent(ArmarEnunciadoComponent);
  fixture.componentRef.setInput('problema', PROBLEMAS_OMAHA.find((p) => p.original === 'Pain')!);
  fixture.componentRef.setInput('dominioNombre', 'Fisiológico');
  fixture.detectChanges();
  return fixture;
}

const escribir = (el: HTMLElement, sel: string, valor: string) =>
  el.querySelector(sel)!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: valor } }));

describe('ArmarEnunciadoComponent (ajuste final Omaha en formato NANDA)', () => {
  it('arma el enunciado real con r/c y m/p y avisa lo que falta', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.aviso-forma').length).toBe(2);
    escribir(el, '.titulo', 'Dolor agudo');
    escribir(el, '.rc', 'herida quirúrgica');
    escribir(el, '.mp', 'se niega a moverse\nEVA alta');
    fixture.detectChanges();
    expect(el.querySelector('.enunciado')?.textContent).toBe('Dolor agudo r/c herida quirúrgica m/p se niega a moverse y EVA alta');
    expect(el.querySelectorAll('.aviso-forma').length).toBe(0);
    expect(el.textContent).toContain('Sistema: Omaha');
  });

  it('en riesgo no pide m/p y antepone "Riesgo de"', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('ion-segment')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'riesgo' } }));
    fixture.detectChanges();
    expect(el.querySelector('.mp')).toBeNull();
    escribir(el, '.titulo', 'Dolor');
    escribir(el, '.rc', 'procedimiento invasivo');
    fixture.detectChanges();
    expect(el.querySelector('.enunciado')?.textContent).toBe('Riesgo de dolor r/c procedimiento invasivo');
  });
});
