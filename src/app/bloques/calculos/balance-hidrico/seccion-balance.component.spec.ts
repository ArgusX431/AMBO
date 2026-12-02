import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeccionBalanceComponent } from './seccion-balance.component';
import { BalanceService } from '../../../core/servicios/balance.service';

describe('SeccionBalanceComponent', () => {
  let fixture: ComponentFixture<SeccionBalanceComponent>;
  let seccion: SeccionBalanceComponent;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    TestBed.inject(BalanceService).reiniciar();
    fixture = TestBed.createComponent(SeccionBalanceComponent);
    fixture.componentRef.setInput('clase', 'ingreso');
    seccion = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('agrega un ingreso y lo muestra con el total', () => {
    seccion.tipo.set('oral');
    seccion.ml.set('300');
    seccion.agregar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.movimiento h3')?.textContent).toContain('Oral: 300 ml');
    expect(pantalla().querySelector('.total-seccion')?.textContent).toBe('300 ml');
    expect(seccion.ml()).toBe('');
  });

  it('muestra el error si falta el tipo', () => {
    seccion.ml.set('300');
    seccion.agregar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toBe('Elegí el tipo.');
  });

  it('borra un ingreso', () => {
    seccion.tipo.set('parenteral');
    seccion.ml.set('500');
    seccion.agregar();
    fixture.detectChanges();
    (pantalla().querySelector('.borrar') as HTMLElement).click();
    fixture.detectChanges();
    expect(pantalla().querySelectorAll('.movimiento').length).toBe(0);
  });

  it('se precarga desde una ficha de solución, sin agregarlo solo', () => {
    const otra = TestBed.createComponent(SeccionBalanceComponent);
    otra.componentRef.setInput('clase', 'ingreso');
    otra.componentRef.setInput('precarga', { tipo: 'parenteral', ml: '500', detalle: 'Solución fisiológica 0,9 %' });
    otra.detectChanges();
    const s = otra.componentInstance;
    expect([s.tipo(), s.ml(), s.detalle()]).toEqual(['parenteral', '500', 'Solución fisiológica 0,9 %']);
    expect(TestBed.inject(BalanceService).movimientos().length).toBe(0);
  });
});
