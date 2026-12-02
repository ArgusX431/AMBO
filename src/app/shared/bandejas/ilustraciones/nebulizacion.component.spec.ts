import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { IlustracionNebulizacionComponent } from './nebulizacion.component';
import bandejas from '../../../../assets/bandejas/bandejas.json';

describe('IlustracionNebulizacionComponent', () => {
  const nebulizacion = bandejas.bandejas.find((b) => b.id === 'nebulizacion')!;

  function crear() {
    const fixture = TestBed.createComponent(IlustracionNebulizacionComponent);
    fixture.componentRef.setInput('nombres', { mascara: 'Máscara para nebulizar' });
    fixture.detectChanges();
    return fixture;
  }

  it('cada elemento del JSON tiene su pieza tocable en el dibujo, y no sobra ninguna', () => {
    const piezas = Array.from(crear().nativeElement.querySelectorAll('.elemento')) as Element[];
    const ids = piezas.map((p) => p.getAttribute('aria-label') === 'Máscara para nebulizar' ? 'mascara' : p.getAttribute('aria-label'));
    expect(ids.sort()).toEqual(nebulizacion.elementos.map((e) => e.id).sort());
  });

  it('tocar una pieza avisa qué elemento se eligió', () => {
    const fixture = crear();
    const elegidos: string[] = [];
    fixture.componentInstance.elegir.subscribe((id) => elegidos.push(id));
    const mascara = fixture.nativeElement.querySelector('[aria-label="Máscara para nebulizar"]') as SVGElement;
    mascara.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    mascara.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(elegidos).toEqual(['mascara', 'mascara']);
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
    fixture.componentRef.setInput('resaltado', 'mascara');
    fixture.detectChanges();
    const resaltados = fixture.nativeElement.querySelectorAll('.elemento.resaltado');
    expect(resaltados.length).toBe(1);
    expect(resaltados[0].getAttribute('aria-label')).toBe('Máscara para nebulizar');
  });
});
