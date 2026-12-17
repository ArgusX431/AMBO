import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { IlustracionSngComponent } from './sng.component';
import bandejas from '../../../../assets/bandejas/bandejas.json';

describe('IlustracionSngComponent', () => {
  const sng = bandejas.bandejas.find((b) => b.id === 'sng')!;

  function crear() {
    const fixture = TestBed.createComponent(IlustracionSngComponent);
    fixture.componentRef.setInput('nombres', { sonda: 'Sonda nasogástrica' });
    fixture.detectChanges();
    return fixture;
  }

  it('cada elemento del JSON tiene su pieza tocable en el dibujo, y no sobra ninguna', () => {
    const piezas = Array.from(crear().nativeElement.querySelectorAll('.elemento')) as Element[];
    const ids = piezas.map((p) => p.getAttribute('aria-label') === 'Sonda nasogástrica' ? 'sonda' : p.getAttribute('aria-label'));
    expect(ids.sort()).toEqual(sng.elementos.map((e) => e.id).sort());
  });

  it('tocar una pieza avisa qué elemento se eligió', () => {
    const fixture = crear();
    const elegidos: string[] = [];
    fixture.componentInstance.elegir.subscribe((id) => elegidos.push(id));
    const sonda = fixture.nativeElement.querySelector('[aria-label="Sonda nasogástrica"]') as SVGElement;
    sonda.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    sonda.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(elegidos).toEqual(['sonda', 'sonda']);
  });

  it('las piezas se pueden usar con teclado y lector de pantalla', () => {
    for (const pieza of Array.from(crear().nativeElement.querySelectorAll('.elemento')) as Element[]) {
      expect(pieza.getAttribute('role')).toBe('button');
      expect(pieza.getAttribute('tabindex')).toBe('0');
      expect(pieza.getAttribute('aria-label')).toBeTruthy();
    }
  });

  it('resalta el elemento elegido', () => {
    const fixture = crear();
    fixture.componentRef.setInput('resaltado', 'sonda');
    fixture.detectChanges();
    const resaltados = fixture.nativeElement.querySelectorAll('.elemento.resaltado');
    expect(resaltados.length).toBe(1);
    expect(resaltados[0].getAttribute('aria-label')).toBe('Sonda nasogástrica');
  });

  it('muestra los números de referencia solo si están prendidos', () => {
    const fixture = crear();
    const numeros = Object.fromEntries(sng.elementos.map((e, i) => [e.id, i + 1]));
    fixture.componentRef.setInput('numeros', numeros);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.numero').length).toBe(0);
    fixture.componentRef.setInput('mostrarNumeros', true);
    fixture.detectChanges();
    const textos = Array.from(fixture.nativeElement.querySelectorAll('.numero text')).map((t) => (t as Element).textContent?.trim());
    expect(textos.length).toBe(12);
    expect(textos).toContain('12');
  });

  it('cada elemento del JSON tiene posición para su número', () => {
    const conPosicion = (fixtureComponente() as unknown as { posiciones: { id: string }[] }).posiciones.map((p) => p.id);
    expect(conPosicion.sort()).toEqual(sng.elementos.map((e) => e.id).sort());
  });

  function fixtureComponente() {
    return TestBed.createComponent(IlustracionSngComponent).componentInstance;
  }
});
