import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { EmergenciasPage } from './emergencias.page';

describe('EmergenciasPage', () => {
  let fixture: ComponentFixture<EmergenciasPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(EmergenciasPage);
    fixture.detectChanges();
  });

  it('tiene un acceso al selector de RCP', () => {
    const item = fixture.nativeElement.querySelector('#item-rcp') as HTMLElement;
    expect(item).toBeTruthy();
    expect(item.textContent).toContain('RCP');
  });

  it('tiene un acceso al control del carro de paro', () => {
    const item = fixture.nativeElement.querySelector('#item-carro-de-paro') as HTMLElement;
    expect(item).toBeTruthy();
    expect(item.textContent).toContain('carro de paro');
  });

  it('tiene un acceso a la recepción del recién nacido (AMBO-216)', () => {
    const item = fixture.nativeElement.querySelector('#item-recepcion-rn') as HTMLElement;
    expect(item.textContent).toContain('Recepción del recién nacido');
  });

  it('tiene un acceso a neonatología (AMBO-218)', () => {
    expect((fixture.nativeElement.querySelector('#item-neonatologia') as HTMLElement).textContent).toContain('Neonatología');
  });

  it('tiene un acceso a la lista de cirugía segura (AMBO-220)', () => {
    expect((fixture.nativeElement.querySelector('#item-cirugia-segura') as HTMLElement).textContent).toContain('Cirugía segura');
  });

  it('tiene un acceso a los cuidados pre y posquirúrgicos (AMBO-221)', () => {
    expect((fixture.nativeElement.querySelector('#item-quirofano') as HTMLElement).textContent).toContain('posquirúrgicos');
  });

  it('el botón del menú tiene nombre para el lector de pantalla', () => {
    // Ionic pasa el aria-label al <button> interno y lo quita del host: se lee el atributo del template.
    const boton = fixture.debugElement.query(By.css('ion-menu-button'));
    expect(boton.attributes['aria-label']).toBe('Abrir menú');
  });

  it('lista los algoritmos resumidos de adulto, pediátrico y neonatal', () => {
    const titulos = Array.from(fixture.nativeElement.querySelectorAll('.algoritmo ion-label')).map((l) =>
      (l as HTMLElement).textContent?.trim(),
    );
    expect(titulos.length).toBe(3);
    expect(titulos[2]).toContain('neonatal');
  });
});
