import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BalanceHidricoPage } from './balance-hidrico.page';

describe('BalanceHidricoPage', () => {
  it('tiene la sección de ingresos y la de egresos', () => {
    const fixture = TestBed.createComponent(BalanceHidricoPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-seccion-balance[clase="ingreso"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-seccion-balance[clase="egreso"]')).toBeTruthy();
  });
});
