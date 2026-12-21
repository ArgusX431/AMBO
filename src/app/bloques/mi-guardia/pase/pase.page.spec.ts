import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PasePage } from './pase.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { datosVacios } from '../../../core/modelos/paciente';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('PasePage (AMBO-257 y 258)', () => {
  let base: DatosLocalesFalso;
  let copiado: string;

  beforeEach(async () => {
    localStorage.clear();
    copiado = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn(async (t: string) => void (copiado = t)) },
      configurable: true,
    });
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: DatosLocalesService, useValue: base }] });
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4', edad: 70, sexo: 'M' });
    if (r.ok) await pacientes.agregarNota(r.registro.id, 'Ingresa al servicio');
  });

  async function crear() {
    const fixture = TestBed.createComponent(PasePage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('arma una tarjeta ISBAR por paciente, sin identificador', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    const tarjeta = el.querySelector('.pase')!;
    expect(tarjeta.querySelectorAll('.seccion-isbar').length).toBe(5);
    expect(tarjeta.textContent).toContain('Paciente 1 · 70 años · M');
    expect(tarjeta.textContent).toContain('Ingresa al servicio');
    expect(tarjeta.textContent).not.toContain('JP');
  });

  it('copia el pase anónimo por defecto', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#copiar-pase') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(copiado).toContain('Pase de guardia (ISBAR)');
    expect(copiado).not.toContain('JP');
    expect(el.querySelector('#mensaje-pase')?.textContent).toContain('copiado');
  });

  it('incluye el identificador solo si se activa, con aviso', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#incluir-identificador')!.dispatchEvent(new CustomEvent('ionChange', { detail: { checked: true } }));
    fixture.detectChanges();
    expect(el.querySelector('#aviso-identificador')).toBeTruthy();
    (el.querySelector('#copiar-pase') as HTMLElement).click();
    await esperar();
    expect(copiado).toContain('JP · 70 años · M');
  });
});
