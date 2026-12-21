import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BibliotecaPage } from './biblioteca.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { BibliotecaService } from '../../../core/servicios/biblioteca.service';
import { diagnosticoVacio } from '../../../core/modelos/biblioteca';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('BibliotecaPage (AMBO-266 a 269)', () => {
  let base: DatosLocalesFalso;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DatosLocalesService, useValue: base }] });
  });

  async function crear() {
    const fixture = TestBed.createComponent(BibliotecaPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('en el navegador avisa que hace falta la app instalada', async () => {
    base.disponible = false;
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#sin-base')).toBeTruthy();
  });

  it('lista los diagnósticos con su enunciado y cambia de tipo', async () => {
    await TestBed.inject(BibliotecaService).guardarDiagnostico({ ...diagnosticoVacio(), titulo: 'Caídas', tipo: 'riesgo', relacionadoCon: ['mareos'] });
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.elemento')?.textContent).toContain('Riesgo de caídas r/c mareos');
    el.querySelector('ion-segment')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'intervencion' } }));
    fixture.detectChanges();
    expect(el.querySelector('#biblioteca-vacia')?.textContent).toContain('ninguna intervención');
    expect(el.querySelector('#nuevo-elemento')?.textContent).toContain('Nueva intervención');
  });
});
