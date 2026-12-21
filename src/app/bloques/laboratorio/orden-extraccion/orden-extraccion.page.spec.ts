import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { OrdenExtraccionPage, TABLA_TUBOS } from './orden-extraccion.page';
import { ColoresTablasService } from '../../../core/servicios/colores-tablas.service';
import tablas from '../../../../assets/tablas/tablas.json';

describe('OrdenExtraccionPage (AMBO-171)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    servidorFalso.verify();
    localStorage.clear();
  });

  function crear() {
    const fixture = TestBed.createComponent(OrdenExtraccionPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/tablas/tablas.json').flush(tablas);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra los hemocultivos primero y después los tubos en orden', () => {
    const el = crear().nativeElement as HTMLElement;
    const numeros = Array.from(el.querySelectorAll('.paso .numero')).map((n) => n.textContent?.trim());
    expect(numeros).toEqual(['0', '1', '2', '3', '4', '5', '…']);
    expect(el.querySelector('.paso-hemocultivos h2')?.textContent).toContain('Hemocultivos');
    const tapas = Array.from(el.querySelectorAll('svg.tubo')).map((s) => s.getAttribute('aria-label'));
    expect(tapas[0]).toBe('Tapa celeste');
    expect(tapas).toHaveLength(tablas.tablas.find((t) => t.id === TABLA_TUBOS)!.filas.length);
  });

  it('usa el color que el usuario eligió para su hospital', () => {
    TestBed.inject(ColoresTablasService).cambiar(TABLA_TUBOS, 'citrato-32', { nombre: 'azul', hex: '#1565C0' });
    const el = crear().nativeElement as HTMLElement;
    const primera = el.querySelector('svg.tubo') as SVGElement;
    expect(primera.getAttribute('aria-label')).toBe('Tapa azul');
    expect(primera.querySelector('rect')?.getAttribute('fill')).toBe('#1565C0');
  });

  it('enlaza a la tabla de tubos', () => {
    const el = crear().nativeElement as HTMLElement;
    expect(el.querySelector('.ir-tubos')?.textContent).toContain('tabla de tubos');
  });

  it('permite anotar los estudios de cada tubo para tu hospital (AMBO-170)', () => {
    const fixture = crear();
    const el = fixture.nativeElement as HTMLElement;
    const estudios = () => el.querySelector('.estudios[data-fila="citrato-32"]')?.textContent ?? '';
    expect(estudios()).toContain('Coagulación');
    (el.querySelector('.editar') as HTMLElement).click();
    fixture.detectChanges();
    el.querySelector('.editar-estudios')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'TP, KPTT y dímero D' } }));
    (el.querySelector('.guardar-estudios') as HTMLElement).click();
    fixture.detectChanges();
    expect(estudios()).toContain('TP, KPTT y dímero D');
    expect(estudios()).toContain('de tu hospital');
    expect(JSON.parse(localStorage.getItem('ambo.estudios-tubos')!)).toEqual({ 'citrato-32': 'TP, KPTT y dímero D' });

    (el.querySelector('.editar') as HTMLElement).click();
    fixture.detectChanges();
    (el.querySelector('.original-estudios') as HTMLElement).click();
    fixture.detectChanges();
    expect(estudios()).toContain('Coagulación');
  });
});
