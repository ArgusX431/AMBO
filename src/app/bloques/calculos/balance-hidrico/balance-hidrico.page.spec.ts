import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BalanceHidricoPage } from './balance-hidrico.page';
import { BalanceService } from '../../../core/servicios/balance.service';

describe('BalanceHidricoPage', () => {
  let fixture: ComponentFixture<BalanceHidricoPage>;
  let balance: BalanceService;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    balance = TestBed.inject(BalanceService);
    balance.reiniciar();
    fixture = TestBed.createComponent(BalanceHidricoPage);
    fixture.detectChanges();
  });

  it('tiene la sección de ingresos y la de egresos', () => {
    expect(pantalla().querySelector('app-seccion-balance[clase="ingreso"]')).toBeTruthy();
    expect(pantalla().querySelector('app-seccion-balance[clase="egreso"]')).toBeTruthy();
  });

  it('con 2000 ml de ingresos y 1500 ml de egresos muestra +500 ml', () => {
    balance.agregar('ingreso', 'parenteral', '2000');
    balance.agregar('egreso', 'diuresis', '1500');
    fixture.detectChanges();
    expect(pantalla().querySelector('.balance-total')?.textContent).toBe('+500 ml');
    expect(pantalla().querySelector('.resultado-balance')?.classList).toContain('positivo');
  });

  it('empezar un turno nuevo pide confirmación antes de borrar', () => {
    balance.agregar('ingreso', 'oral', '300');
    fixture.detectChanges();
    (pantalla().querySelector('.nuevo-turno') as HTMLElement).click();
    fixture.detectChanges();
    expect(balance.movimientos().length).toBe(1);
    (pantalla().querySelector('.confirmar') as HTMLElement).click();
    fixture.detectChanges();
    expect(balance.movimientos().length).toBe(0);
  });
});
