import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VistaTablaPage } from './vista-tabla.page';

describe('VistaTablaPage', () => {
  let servidorFalso: HttpTestingController;
  const paquete = {
    tablas: [
      {
        id: 'prueba', titulo: 'Tabla de prueba', modulo: 'medicacion', descripcion: 'Descripción',
        columnas: [{ id: 'a', titulo: 'A' }], filas: [{ id: 'f1', celdas: { a: 'Fila 1' }, color: { nombre: 'rojo', hex: '#D32F2F' } }],
        colorPersonalizable: true,
        avisos: [{ nivel: 'precaucion', texto: 'Aviso de prueba' }], notas: ['Nota'], fuente: 'Fuente de prueba',
        autor: 'Test', revisor: null, fecha: '2026-12-01', version: 1,
      },
    ],
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [VistaTablaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrirFixture(id: string) {
    const fixture = TestBed.createComponent(VistaTablaPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(paquete);
    fixture.detectChanges();
    return fixture;
  }

  function abrir(id: string): HTMLElement {
    const fixture = TestBed.createComponent(VistaTablaPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(paquete);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la tabla con sus avisos, notas y respaldo', () => {
    const pantalla = abrir('prueba');
    expect(pantalla.querySelector('h1')?.textContent).toBe('Tabla de prueba');
    expect(pantalla.querySelector('app-aviso')?.textContent).toContain('Aviso de prueba');
    expect(pantalla.querySelector('app-tabla')).toBeTruthy();
    expect(pantalla.querySelector('.respaldo')?.textContent).toContain('Pendiente de revisión');
  });

  it('avisa si la tabla no existe', () => {
    expect(abrir('nada').textContent).toContain('No se encontró la tabla.');
  });

  it('se pueden cambiar los colores, queda marcado y se puede volver al original', () => {
    const fixture = abrirFixture('prueba');
    const pantalla = fixture.nativeElement as HTMLElement;
    (pantalla.querySelector('.alternar-edicion') as HTMLElement).click();
    fixture.detectChanges();
    (pantalla.querySelector('.opcion-color[aria-label="celeste"]') as HTMLElement).click();
    fixture.detectChanges();
    expect(pantalla.querySelector('.nombre-color')?.textContent).toContain('celeste');
    expect(pantalla.querySelector('.nota-personalizada')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('ambo.colores-tablas')!)).toEqual({ prueba: { f1: { nombre: 'celeste', hex: '#4FC3F7' } } });
    (pantalla.querySelector('.restablecer-todo') as HTMLElement).click();
    fixture.detectChanges();
    expect(pantalla.querySelector('.nombre-color')?.textContent).toContain('rojo');
    expect(pantalla.querySelector('.nota-personalizada')).toBeNull();
  });
});
