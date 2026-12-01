import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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

  it('el botón del menú tiene nombre para el lector de pantalla', () => {
    expect(fixture.nativeElement.querySelector('ion-menu-button').getAttribute('aria-label')).toBe('Abrir menú');
  });
});
