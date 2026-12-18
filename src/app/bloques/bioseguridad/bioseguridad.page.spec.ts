import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BioseguridadPage } from './bioseguridad.page';

describe('BioseguridadPage (AMBO-223)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(BioseguridadPage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('ya no dice "Próximamente"', () => {
    expect(abrir().textContent).not.toContain('Próximamente');
  });

  it('tiene los accesos a aislamientos, higiene de manos y EPP', () => {
    const el = abrir();
    expect(el.querySelector('#item-aislamientos')?.textContent).toContain('Aislamientos');
    expect(el.querySelector('#item-lavado-manos')?.textContent).toContain('Higiene de manos');
    expect(el.querySelector('#item-epp')?.textContent).toContain('protección personal');
  });

  it('arranca con el acceso a "Me pinché o me salpiqué" (AMBO-228)', () => {
    expect(abrir().querySelector('#item-cortopunzante')?.textContent).toContain('Me pinché');
  });

  it('tiene el acceso a residuos patogénicos (AMBO-231)', () => {
    expect(abrir().querySelector('#item-residuos')?.textContent).toContain('Residuos patogénicos');
  });

  it('tiene el acceso al calendario de vacunación (AMBO-234)', () => {
    expect(abrir().querySelector('#item-vacunacion')?.textContent).toContain('Calendario de vacunación');
  });

  it('tiene el acceso a las fichas de vacunas (AMBO-236)', () => {
    expect(abrir().querySelector('#item-vacunas')?.textContent).toContain('Cadena de frío');
  });
});
