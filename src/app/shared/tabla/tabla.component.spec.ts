import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { TablaComponent } from './tabla.component';
import { Tabla } from '../../core/modelos/tabla.model';

const TABLA: Tabla = {
  id: 'prueba', titulo: 'Tabla de prueba', modulo: 'medicacion', descripcion: '',
  columnas: [{ id: 'calibre', titulo: 'Calibre' }, { id: 'uso', titulo: 'Uso' }, { id: 'nota', titulo: 'Nota' }],
  filas: [
    { id: 'g18', celdas: { calibre: '18 G', uso: 'Transfusión' }, color: { nombre: 'verde', hex: '#2e8b57' } },
    { celdas: { calibre: '22 G', uso: 'Venas frágiles', nota: 'Pediatría' } },
  ],
  avisos: [], notas: [], fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-12-01', version: 1,
};

describe('TablaComponent', () => {
  function mostrar(): HTMLElement {
    const fixture = TestBed.createComponent(TablaComponent);
    fixture.componentRef.setInput('tabla', TABLA);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra cada fila como tarjeta con su título y sus datos', () => {
    const filas = mostrar().querySelectorAll('.fila');
    expect(filas.length).toBe(2);
    expect(filas[0].querySelector('h3')?.textContent).toContain('18 G');
    expect(filas[0].querySelector('dd')?.textContent).toBe('Transfusión');
  });

  it('muestra la muestra de color y su nombre cuando la fila tiene color', () => {
    const pantalla = mostrar();
    const muestra = pantalla.querySelector('.muestra') as HTMLElement;
    expect(muestra.style.backgroundColor).toBe('rgb(46, 139, 87)');
    expect(pantalla.querySelector('.nombre-color')?.textContent).toContain('verde');
    expect(pantalla.querySelectorAll('.muestra').length).toBe(1);
  });

  it('no muestra las columnas vacías', () => {
    const filas = mostrar().querySelectorAll('.fila');
    expect(filas[0].querySelectorAll('dt').length).toBe(1);
    expect(filas[1].querySelectorAll('dt').length).toBe(2);
  });

  it('usa el color elegido por el usuario en lugar del original', () => {
    const fixture = TestBed.createComponent(TablaComponent);
    fixture.componentRef.setInput('tabla', TABLA);
    fixture.componentRef.setInput('colores', { g18: { nombre: 'rosa', hex: '#F06292' } });
    fixture.detectChanges();
    const fila = fixture.nativeElement.querySelector('.fila') as HTMLElement;
    expect(fila.querySelector('.nombre-color')?.textContent).toContain('rosa');
    expect(fila.querySelector('.marca-personalizado')?.textContent).toContain('tu hospital');
  });

  it('en modo edición muestra la paleta solo en las filas con id y avisa el color elegido', () => {
    const fixture = TestBed.createComponent(TablaComponent);
    fixture.componentRef.setInput('tabla', TABLA);
    fixture.componentRef.setInput('editando', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.paleta').length).toBe(1);
    const elegidos: string[] = [];
    fixture.componentInstance.cambiarColor.subscribe((c) => elegidos.push(`${c.fila}:${c.color.nombre}`));
    (fixture.nativeElement.querySelector('.opcion-color[aria-label="lila"]') as HTMLElement).click();
    expect(elegidos).toEqual(['g18:lila']);
  });
});
