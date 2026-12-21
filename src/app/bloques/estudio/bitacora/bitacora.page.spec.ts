import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BitacoraPage } from './bitacora.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { ENTREGADOR } from '../../../core/servicios/archivos.service';
import { ROTACIONES_ESTUDIO } from '../../../core/modelos/estudio';
import { COLECCION_HORAS } from '../../../core/modelos/bitacora';
import { textoDePdf } from '../../../core/utilidades/pdf';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('BitacoraPage (AMBO-301 a 303)', () => {
  let base: DatosLocalesFalso;
  let pdf: Uint8Array | null;

  beforeEach(() => {
    base = new DatosLocalesFalso();
    pdf = null;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ENTREGADOR, useValue: { entregar: async (_n: string, b: Uint8Array) => ((pdf = b), 'descargado') } },
      ],
    });
  });

  async function crear() {
    const fixture = TestBed.createComponent(BitacoraPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  const escribir = (el: HTMLElement, sel: string, valor: string) =>
    el.querySelector(sel)!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: valor } }));
  const elegir = (el: HTMLElement, sel: string, valor: string) =>
    el.querySelector(sel)!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: valor } }));

  it('carga horas y muestra el total por rotación', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    for (const h of ['6', '7,5']) {
      elegir(el, '.rotacion-horas', ROTACIONES_ESTUDIO[0]);
      escribir(el, '.cantidad-horas', h);
      (el.querySelector('#agregar-horas') as HTMLElement).click();
      await esperar();
      fixture.detectChanges();
    }
    expect(base.cantidad(COLECCION_HORAS)).toBe(2);
    expect(el.querySelectorAll('.registro-horas').length).toBe(2);
    elegir(el, 'ion-segment', 'resumen');
    fixture.detectChanges();
    expect(el.querySelector('.total-rotacion')?.textContent).toContain('13,5 h');
  });

  it('elige el procedimiento de la lista y exporta el PDF sin notas', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    elegir(el, 'ion-segment', 'procedimientos');
    fixture.detectChanges();
    elegir(el, '.rotacion-proc', ROTACIONES_ESTUDIO[0]);
    elegir(el, '.procedimiento', 'Nebulización');
    escribir(el, '.nota-proc', 'me corrigieron la técnica');
    (el.querySelector('#agregar-procedimiento') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('.registro-procedimiento')?.textContent).toContain('Nebulización');
    elegir(el, 'ion-segment', 'resumen');
    fixture.detectChanges();
    expect(el.querySelector('.conteo-procedimiento')?.textContent).toContain('1 hechos');
    (el.querySelector('#exportar-bitacora') as HTMLElement).click();
    await esperar();
    const texto = textoDePdf(pdf!);
    expect(texto).toContain('Nebulización: 1 realizados');
    expect(texto).not.toContain('me corrigieron');
  });

  it('muestra los errores si falta la rotación', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    escribir(el, '.cantidad-horas', '6');
    (el.querySelector('#agregar-horas') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('.problema')?.textContent).toContain('rotación');
  });
});
