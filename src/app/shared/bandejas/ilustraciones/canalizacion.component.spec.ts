import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { IlustracionCanalizacionComponent } from './canalizacion.component';
import bandejas from '../../../../assets/bandejas/bandejas.json';

describe('IlustracionCanalizacionComponent', () => {
  const canalizacion = bandejas.bandejas.find((b) => b.id === 'canalizacion')!;

  function crear() {
    const fixture = TestBed.createComponent(IlustracionCanalizacionComponent);
    fixture.componentRef.setInput('nombres', { torniquete: 'Torniquete' });
    fixture.detectChanges();
    return fixture;
  }

  it('cada elemento del JSON tiene su pieza tocable en el dibujo, y no sobra ninguna', () => {
    const piezas = Array.from(crear().nativeElement.querySelectorAll('.elemento')) as Element[];
    const ids = piezas.map((p) => p.getAttribute('aria-label') === 'Torniquete' ? 'torniquete' : p.getAttribute('aria-label'));
    expect(ids.sort()).toEqual(canalizacion.elementos.map((e) => e.id).sort());
  });

  it('tocar una pieza avisa qué elemento se eligió', () => {
    const fixture = crear();
    const elegidos: string[] = [];
    fixture.componentInstance.elegir.subscribe((id) => elegidos.push(id));
    const torniquete = fixture.nativeElement.querySelector('[aria-label="Torniquete"]') as SVGElement;
    torniquete.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    torniquete.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(elegidos).toEqual(['torniquete', 'torniquete']);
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
    fixture.componentRef.setInput('resaltado', 'torniquete');
    fixture.detectChanges();
    const resaltados = fixture.nativeElement.querySelectorAll('.elemento.resaltado');
    expect(resaltados.length).toBe(1);
    expect(resaltados[0].getAttribute('aria-label')).toBe('Torniquete');
  });

  it('muestra los números de referencia solo si están prendidos', () => {
    const fixture = crear();
    const numeros = Object.fromEntries(canalizacion.elementos.map((e, i) => [e.id, i + 1]));
    fixture.componentRef.setInput('numeros', numeros);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.numero').length).toBe(0);
    fixture.componentRef.setInput('mostrarNumeros', true);
    fixture.detectChanges();
    const textos = Array.from(fixture.nativeElement.querySelectorAll('.numero text')).map((t) => (t as Element).textContent?.trim());
    expect(textos.length).toBe(13);
    expect(textos).toContain('13');
  });

  it('cada elemento del JSON tiene posición para su número', () => {
    const conPosicion = (fixtureComponente() as unknown as { posiciones: { id: string }[] }).posiciones.map((p) => p.id);
    expect(conPosicion.sort()).toEqual(canalizacion.elementos.map((e) => e.id).sort());
  });

  function fixtureComponente() {
    return TestBed.createComponent(IlustracionCanalizacionComponent).componentInstance;
  }
});
