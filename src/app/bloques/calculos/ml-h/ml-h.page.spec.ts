import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MlHPage } from './ml-h.page';

describe('MlHPage', () => {
  let fixture: ComponentFixture<MlHPage>;
  let pagina: MlHPage;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(MlHPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('sin datos pide completar y no muestra resultado', () => {
    expect(pantalla().querySelector('.completar')).toBeTruthy();
    expect(pantalla().querySelector('app-formula-pasos')).toBeNull();
  });

  it('1000 ml en 8 h muestra 125 ml/h y la fórmula', () => {
    pagina.volumen.set('1000');
    pagina.horas.set('8');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('125');
    expect(pantalla().querySelector('.formula')?.textContent).toContain('ml/h');
  });

  it('con cero muestra el error y no el resultado', () => {
    pagina.volumen.set('1000');
    pagina.horas.set('0');
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toContain('mayor que cero');
    expect(pantalla().querySelector('app-formula-pasos')).toBeNull();
  });
});
