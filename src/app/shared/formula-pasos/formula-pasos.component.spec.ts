import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FormulaPasosComponent } from './formula-pasos.component';
import { ResultadoCalculo } from '../../core/modelos/calculo.model';

function mostrar(resultado: ResultadoCalculo): HTMLElement {
  const fixture = TestBed.createComponent(FormulaPasosComponent);
  fixture.componentRef.setInput('resultado', resultado);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('FormulaPasosComponent', () => {
  const base: ResultadoCalculo = {
    valor: 125,
    unidad: 'ml/h',
    texto: '125',
    formula: 'ml/h = volumen ÷ horas',
    pasos: ['1000 ml ÷ 8 h = 125 ml/h'],
  };

  it('muestra el resultado, la fórmula y los pasos', () => {
    const pantalla = mostrar(base);
    expect(pantalla.querySelector('.resultado')?.textContent).toContain('125');
    expect(pantalla.querySelector('.resultado')?.textContent).toContain('ml/h');
    expect(pantalla.querySelector('.formula')?.textContent).toBe('ml/h = volumen ÷ horas');
    expect(pantalla.querySelectorAll('.pasos li').length).toBe(1);
    expect(pantalla.querySelector('.redondeado')).toBeNull();
  });

  it('muestra el redondeado y los avisos cuando los hay', () => {
    const pantalla = mostrar({ ...base, redondeado: { valor: 21, texto: '21' }, avisos: ['Revisá esto'] });
    expect(pantalla.querySelector('.redondeado')?.textContent).toContain('21 ml/h');
    expect(pantalla.querySelector('.aviso-resultado')?.textContent).toBe('Revisá esto');
  });
});
