import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RcpPage } from './rcp.page';

describe('RcpPage', () => {
  let fixture: ComponentFixture<RcpPage>;
  let pagina: RcpPage;
  const texto = (selector: string) => (fixture.nativeElement.querySelector(selector) as HTMLElement).textContent?.trim();
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(RcpPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('arranca en adulto con un reanimador: 30:2', () => {
    expect(texto('.escenario')).toBe('Adulto · 1 reanimador · 30:2');
    expect(texto('.relacion')).toBe('30:2');
  });

  it('pediátrico con dos reanimadores muestra 15:2 y deja visible el escenario elegido', () => {
    pagina.elegirPaciente(cambio('pediatrico'));
    pagina.elegirReanimadores(cambio('2'));
    fixture.detectChanges();
    expect(texto('.escenario')).toBe('Pediátrico · 2 o más reanimadores · 15:2');
    expect(texto('.relacion')).toBe('15:2');
  });

  it('el escenario está en el encabezado fijo, no en el contenido que se desplaza', () => {
    expect(fixture.nativeElement.querySelector('ion-header .escenario')).toBeTruthy();
  });

  it('ignora valores desconocidos', () => {
    pagina.elegirPaciente(cambio('otro'));
    pagina.elegirReanimadores(cambio('7'));
    fixture.detectChanges();
    expect(texto('.relacion')).toBe('30:2');
  });

  it('avisa que el contenido está pendiente de revisión', () => {
    expect(texto('app-aviso')).toContain('pendiente de revisión');
  });
});
