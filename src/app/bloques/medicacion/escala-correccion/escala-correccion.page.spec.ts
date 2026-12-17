import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AVISO_ESCALA, EscalaCorreccionPage } from './escala-correccion.page';
import { EscalaCorreccionService } from '../../../core/servicios/escala-correccion.service';

describe('EscalaCorreccionPage (AMBO-125)', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function crear() {
    const fixture = TestBed.createComponent(EscalaCorreccionPage);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el aviso de que la escala es la indicada por el médico y arranca vacía', () => {
    const el = crear().nativeElement as HTMLElement;
    expect(el.querySelector('app-aviso')?.textContent).toContain('indicó el médico');
    expect(AVISO_ESCALA).toContain('no propone dosis');
    expect(el.querySelector('.vacio')).not.toBeNull();
    expect(el.querySelectorAll('.fila').length).toBe(0);
  });

  it('se cargan filas y se guardan en el teléfono', () => {
    const fixture = crear();
    const pagina = fixture.componentInstance;
    pagina.agregarFila();
    pagina.cambiar(0, 'desde', '10');
    pagina.cambiar(0, 'hasta', '20');
    pagina.cambiar(0, 'unidades', '1');
    pagina.agregarFila();
    pagina.cambiar(1, 'desde', '21');
    pagina.cambiar(1, 'unidades', '2');
    pagina.guardar();
    fixture.detectChanges();
    expect(pagina.errores()).toEqual([]);
    expect((fixture.nativeElement as HTMLElement).querySelector('.ok')).not.toBeNull();
    expect(TestBed.inject(EscalaCorreccionService).filas()).toHaveLength(2);
    expect(localStorage.getItem('ambo.escala-correccion')).not.toBeNull();
  });

  it('muestra los errores y no guarda si está mal cargada', () => {
    const fixture = crear();
    const pagina = fixture.componentInstance;
    pagina.agregarFila();
    pagina.guardar();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.errores li').length).toBeGreaterThan(0);
    expect(localStorage.getItem('ambo.escala-correccion')).toBeNull();
  });

  it('borrar todo deja la escala vacía', () => {
    TestBed.inject(EscalaCorreccionService).guardar([{ desde: 10, hasta: null, unidades: 1 }]);
    const fixture = crear();
    expect(fixture.componentInstance.borrador()).toHaveLength(1);
    fixture.componentInstance.borrarTodo();
    expect(TestBed.inject(EscalaCorreccionService).filas()).toEqual([]);
  });
});
