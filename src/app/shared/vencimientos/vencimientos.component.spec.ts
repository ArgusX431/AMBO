import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VencimientosComponent } from './vencimientos.component';
import { VencimientosService } from '../../core/servicios/vencimientos.service';

describe('VencimientosComponent', () => {
  let fixture: ComponentFixture<VencimientosComponent>;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    const servicio = TestBed.inject(VencimientosService);
    servicio.agregar('carro', 'Vigente', '2027-06-01');
    servicio.agregar('carro', 'Por vencer', '2026-12-20');
    servicio.agregar('carro', 'Vencido', '2026-11-25');
    fixture = TestBed.createComponent(VencimientosComponent);
    fixture.componentRef.setInput('lista', 'carro');
    fixture.componentInstance.hoy = () => new Date(2026, 11, 2);
    fixture.detectChanges();
  });

  it('ordena por fecha y resalta lo vencido y lo que vence en 30 días', () => {
    const items = Array.from(pantalla().querySelectorAll('.vencimiento')) as HTMLElement[];
    expect(items.map((i) => i.querySelector('h3')?.textContent)).toEqual(['Vencido', 'Por vencer', 'Vigente']);
    expect(items[0].classList).toContain('vencido');
    expect(items[1].classList).toContain('por-vencer');
    expect(items[2].classList).toContain('vigente');
    expect(items[1].textContent).toContain('Vence en 18 días');
    expect(pantalla().querySelector('.resumen-alertas')?.textContent).toContain('2 elementos');
  });

  it('agrega un vencimiento nuevo y muestra el error si falta la fecha', () => {
    const c = fixture.componentInstance;
    c.nombre.set('Atropina');
    c.agregar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toContain('fecha');
    c.fecha.set('2027-01-15');
    c.agregar();
    fixture.detectChanges();
    expect(pantalla().querySelectorAll('.vencimiento').length).toBe(4);
  });
});
