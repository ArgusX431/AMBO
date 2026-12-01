import { describe, it, expect, beforeEach } from 'vitest';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AvisoComponent } from './aviso.component';

/** Componente de prueba para comprobar que el texto de adentro se muestra. */
@Component({
  imports: [AvisoComponent],
  template: `<app-aviso nivel="critico">Nunca en bolo.</app-aviso>`,
})
class PruebaConTexto {}

describe('AvisoComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AvisoComponent, PruebaConTexto] });
  });

  function crear(nivel: 'critico' | 'precaucion' | 'info'): HTMLElement {
    const fixture = TestBed.createComponent(AvisoComponent);
    fixture.componentRef.setInput('nivel', nivel);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el texto que se pone adentro', () => {
    const fixture = TestBed.createComponent(PruebaConTexto);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nunca en bolo.');
  });

  it('un aviso crítico se destaca y se anuncia como alerta', () => {
    const aviso = crear('critico').querySelector('.aviso');
    expect(aviso?.classList).toContain('aviso-critico');
    expect(aviso?.getAttribute('role')).toBe('alert');
    expect(aviso?.textContent).toContain('Crítico');
  });

  it('cada nivel tiene su etiqueta y su ícono', () => {
    const precaucion = crear('precaucion');
    expect(precaucion.textContent).toContain('Precaución');
    // Ionic pasa el ícono como propiedad del elemento (no como atributo).
    const icono = precaucion.querySelector('ion-icon') as unknown as { name?: string } | null;
    expect(icono?.name).toBe('warning-outline');

    const info = crear('info');
    expect(info.textContent).toContain('Información');
    expect(info.querySelector('.aviso')?.getAttribute('role')).toBe('note');
  });
});
