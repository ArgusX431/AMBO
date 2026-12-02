import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MicrogotasMinPage } from './microgotas-min.page';

describe('MicrogotasMinPage', () => {
  let fixture: ComponentFixture<MicrogotasMinPage>;
  let pagina: MicrogotasMinPage;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(MicrogotasMinPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('500 ml en 8 h muestra 62,5 y redondeado 63 microgotas/min', () => {
    pagina.volumen.set('500');
    pagina.horas.set('8');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('62,5');
    expect(pantalla().querySelector('.redondeado')?.textContent).toContain('63');
  });

  it('con un campo negativo muestra el error', () => {
    pagina.volumen.set('-500');
    pagina.horas.set('8');
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toContain('mayor que cero');
    expect(pantalla().querySelector('app-formula-pasos')).toBeNull();
  });
});
