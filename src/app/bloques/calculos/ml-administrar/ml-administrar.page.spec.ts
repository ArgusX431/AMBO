import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MlAdministrarPage } from './ml-administrar.page';

describe('MlAdministrarPage', () => {
  let fixture: ComponentFixture<MlAdministrarPage>;
  let pagina: MlAdministrarPage;
  const pantalla = () => fixture.nativeElement as HTMLElement;
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(MlAdministrarPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra siempre el aviso de doble chequeo', () => {
    const aviso = pantalla().querySelector('app-aviso');
    expect(aviso?.textContent).toContain('Doble chequeo');
  });

  it('no trae ninguna dosis cargada: el campo arranca vacío', () => {
    expect(pagina.dosis()).toBe('');
    expect(pantalla().querySelector('app-formula-pasos')).toBeNull();
  });

  it('500 mg con 1 g en 10 ml muestra 5 ml', () => {
    pagina.dosis.set('500');
    pagina.elegirUnidad('cantidad', cambio('g'));
    pagina.cantidad.set('1');
    pagina.volumen.set('10');
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado .valor')?.textContent).toBe('5');
    expect(pantalla().querySelector('.resultado .unidad')?.textContent).toBe('ml');
  });

  it('avisa si se mezclan UI con mg', () => {
    pagina.elegirUnidad('dosis', cambio('UI'));
    fixture.detectChanges();
    expect(pantalla().querySelector('.error')?.textContent).toContain('UI');
  });
});
