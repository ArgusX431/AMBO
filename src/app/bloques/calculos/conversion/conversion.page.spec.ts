import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConversionPage } from './conversion.page';

describe('ConversionPage', () => {
  let fixture: ComponentFixture<ConversionPage>;
  let pagina: ConversionPage;
  const pantalla = () => fixture.nativeElement as HTMLElement;
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConversionPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('1 g muestra 1000 mg con la equivalencia usada', () => {
    pagina.valor.set('1');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('1000');
    expect(pantalla().querySelector('.formula')?.textContent).toBe('1 g = 1000 mg');
  });

  it('al elegir otro grupo propone sus unidades', () => {
    pagina.elegirGrupo(cambio('tiempo'));
    pagina.valor.set('2');
    fixture.detectChanges();
    expect(pagina.desde()).toBe('h');
    expect(pagina.hacia()).toBe('min');
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('120');
  });

  it('invertir da vuelta la conversión', () => {
    pagina.valor.set('500');
    pagina.invertir();
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado')?.textContent).toContain('0,5');
  });
});
