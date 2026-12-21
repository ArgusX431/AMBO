import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { FichaFormPage } from './ficha-form.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { COLECCION_PACIENTES, PacientesService } from '../../../core/servicios/pacientes.service';
import { datosVacios } from '../../../core/modelos/paciente';


/** Deja correr las promesas pendientes (la base falsa responde enseguida). */
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('FichaFormPage (AMBO-247, 248 y 249)', () => {
  let base: DatosLocalesFalso;

  function configurar(id: string | null) {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } } },
      ],
    });
  }

  async function crear() {
    const fixture = TestBed.createComponent(FichaFormPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  function escribir(el: HTMLElement, selector: string, valor: string) {
    el.querySelector(selector)!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: valor } }));
  }

  describe('nueva ficha', () => {
    beforeEach(() => configurar(null));

    it('no guarda un DNI como identificador', async () => {
      const fixture = await crear();
      const el: HTMLElement = fixture.nativeElement;
      escribir(el, '.identificador', '30.123.456');
      escribir(el, '.sector', 'UTI');
      escribir(el, '.cama', '4');
      (el.querySelector('#guardar-ficha') as HTMLElement).click();
      await esperar();
      fixture.detectChanges();
      expect(el.textContent).toContain('No cargues el DNI');
      expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
    });

    it('no tiene campos para nombre completo, DNI ni fotos', async () => {
      const el: HTMLElement = (await crear()).nativeElement;
      expect(el.querySelector('input[type="file"]')).toBeNull();
      const etiquetas = Array.from(el.querySelectorAll('ion-input, ion-textarea, ion-select')).map((c) => c.getAttribute('label') ?? '');
      expect(etiquetas.join(' ')).not.toMatch(/DNI|Nombre|Foto/i);
    });

    it('guarda la ficha con sus secciones y abre la ficha', async () => {
      const fixture = await crear();
      const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      const el: HTMLElement = fixture.nativeElement;
      escribir(el, '.identificador', 'JP');
      escribir(el, '.edad', '70');
      escribir(el, '.sector', 'UTI');
      escribir(el, '.cama', '4');
      escribir(el, '.seccion-alergias', 'Penicilina');
      (el.querySelector('#guardar-ficha') as HTMLElement).click();
      await esperar();
      const [r] = await base.listar<{ identificador: string; edad: number; secciones: { alergias: string } }>(COLECCION_PACIENTES);
      expect(r.datos.identificador).toBe('JP');
      expect(r.datos.edad).toBe(70);
      expect(r.datos.secciones.alergias).toBe('Penicilina');
      expect(navegar).toHaveBeenCalledWith(['/mi-guardia/ficha', r.id], { replaceUrl: true });
    });
  });

  describe('editar', () => {
    it('carga los datos de la ficha y guarda los cambios', async () => {
      configurar('x');
      await base.crear(COLECCION_PACIENTES, 'x', {
        ...datosVacios(),
        identificador: 'JP',
        sector: 'UTI',
        cama: '4',
        estado: 'activa',
        registro: [],
      });
      const fixture = await crear();
      vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('ion-title')?.textContent).toContain('Editar ficha');
      expect((el.querySelector('.identificador') as unknown as { value: string }).value).toBe('JP');
      escribir(el, '.cama', '7');
      (el.querySelector('#guardar-ficha') as HTMLElement).click();
      await esperar();
      expect((await TestBed.inject(PacientesService).leer('x'))!.datos.cama).toBe('7');
    });
  });
});
