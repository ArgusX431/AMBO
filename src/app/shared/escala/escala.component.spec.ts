import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { EscalaComponent } from './escala.component';
import { Escala } from '../../core/modelos/escala.model';

const escala: Escala = {
  id: 'prueba',
  titulo: 'Escala de prueba',
  sinonimos: [],
  modulo: 'valoracion',
  descripcion: '',
  items: [
    { id: 'a', titulo: 'Ítem A', opciones: [{ texto: 'No', puntos: 0 }, { texto: 'Sí', puntos: 2 }] },
    { id: 'b', titulo: 'Ítem B', opciones: [{ texto: 'No', puntos: 0 }, { texto: 'Sí', puntos: 2 }] },
  ],
  interpretacion: [
    { desde: 0, hasta: 2, texto: 'Puntaje bajo', nivel: 'critico' },
    { desde: 3, hasta: 4, texto: 'Puntaje bueno', nivel: 'info' },
  ],
  notas: [],
  fuente: 'Prueba',
  licencia: 'Prueba',
  autor: 'Test',
  revisor: null,
  fecha: '2026-12-01',
  version: 1,
};

/** Simula el evento ionChange del grupo de opciones. */
const elegir = (indice: number) => new CustomEvent('ionChange', { detail: { value: indice } });

describe('EscalaComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EscalaComponent] });
  });

  function crear() {
    const fixture = TestBed.createComponent(EscalaComponent);
    fixture.componentRef.setInput('escala', escala);
    fixture.detectChanges();
    return fixture;
  }

  it('dibuja un grupo de opciones por cada ítem del JSON', () => {
    const pantalla = crear().nativeElement as HTMLElement;
    expect(pantalla.querySelectorAll('.item-escala').length).toBe(2);
    expect(pantalla.querySelectorAll('ion-radio').length).toBe(4);
  });

  it('suma el puntaje e interpreta recién cuando está completa', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c['elegir']('a', elegir(1));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.total').textContent).toContain('2');
    expect(fixture.nativeElement.querySelector('app-aviso')).toBeNull();

    c['elegir']('b', elegir(1));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.total').textContent).toContain('4');
    expect(fixture.nativeElement.querySelector('app-aviso').textContent).toContain('Puntaje bueno');
  });

  it('reiniciar borra las respuestas', () => {
    const fixture = crear();
    fixture.componentInstance['elegir']('a', elegir(1));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.reiniciar') as HTMLElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance['resultado']().respondidos).toBe(0);
  });

  it('muestra los subtotales de los ítems con abreviatura (ej.: O4 V5 M6)', () => {
    const conAbreviatura: Escala = {
      ...escala,
      items: escala.items.map((item, i) => ({ ...item, abreviatura: i === 0 ? 'X' : 'Y' })),
    };
    const fixture = TestBed.createComponent(EscalaComponent);
    fixture.componentRef.setInput('escala', conAbreviatura);
    fixture.detectChanges();
    fixture.componentInstance.elegir('a', elegir(1));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.subtotales')?.textContent).toBe('X2');
    fixture.componentInstance.elegir('b', elegir(0));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.subtotales')?.textContent).toBe('X2 Y0');
  });

  it('sin abreviaturas no muestra subtotales', () => {
    const fixture = crear();
    fixture.componentInstance.elegir('a', elegir(1));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.subtotales')).toBeNull();
  });
});
