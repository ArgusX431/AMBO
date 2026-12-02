import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GotasMinPage } from './gotas-min.page';

describe('GotasMinPage', () => {
  let fixture: ComponentFixture<GotasMinPage>;
  let pagina: GotasMinPage;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(GotasMinPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('arranca con el factor 20 de macrogotero', () => {
    expect(pagina.factor()).toBe('20');
  });

  it('500 ml en 8 h muestra 20,8 y redondeado 21 gotas/min', () => {
    pagina.volumen.set('500');
    pagina.horas.set('8');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('20,8');
    expect(pantalla().querySelector('.redondeado')?.textContent).toContain('21');
  });

  it('al cambiar el factor cambia el resultado', () => {
    pagina.volumen.set('500');
    pagina.horas.set('8');
    pagina.factor.set('10');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('10,4');
  });

  it('ofrece abrir la guía de goteo con el valor redondeado', () => {
    pagina.volumen.set('500');
    pagina.horas.set('8');
    fixture.detectChanges();
    const boton = pantalla().querySelector('.guiar') as HTMLElement;
    expect(boton.textContent).toContain('21 gotas/min');
  });

  it('llega precargada desde una ficha de solución', () => {
    const otra = TestBed.createComponent(GotasMinPage);
    otra.componentRef.setInput('volumen', '1000');
    otra.componentRef.setInput('solucion', 'Ringer lactato');
    otra.detectChanges();
    expect(otra.componentInstance.volumen()).toBe('1000');
    expect((otra.nativeElement as HTMLElement).querySelector('.solucion-elegida')?.textContent).toContain('Ringer lactato');
  });
});
