import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { FichaPacientePage } from './ficha-paciente.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { COLECCION_CASOS_ANONIMOS, COLECCION_PACIENTES, PacientesService } from '../../../core/servicios/pacientes.service';
import { FichaPaciente, datosVacios } from '../../../core/modelos/paciente';

/** Deja correr las promesas pendientes (la base falsa responde enseguida). */
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('FichaPacientePage (AMBO-248, 249 y 253)', () => {
  let base: DatosLocalesFalso;

  beforeEach(async () => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'x' }) } } },
      ],
    });
    const ficha: FichaPaciente = {
      ...datosVacios(),
      identificador: 'JP',
      sector: 'UTI',
      cama: '4',
      edad: 70,
      sexo: 'M',
      estado: 'activa',
      registro: [
        { id: 'n2', fecha: '2026-12-21T10:00:00.000Z', texto: 'Segunda' },
        { id: 'n1', fecha: '2026-12-21T08:00:00.000Z', texto: 'Primera' },
      ],
    };
    ficha.secciones.alergias = 'Penicilina';
    await base.crear(COLECCION_PACIENTES, 'x', ficha);
  });

  async function crear() {
    const fixture = TestBed.createComponent(FichaPacientePage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el identificador mínimo y solo las secciones con texto', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#identificador')?.textContent).toBe('JP');
    expect(el.querySelector('#ubicacion')?.textContent).toContain('UTI · cama 4 · 70 años · M');
    expect(el.querySelectorAll('.seccion').length).toBe(1);
    expect(el.querySelector('.seccion-alergias')?.textContent).toContain('Penicilina');
  });

  it('ordena el registro por hora (AMBO-253)', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(Array.from(el.querySelectorAll('.texto-nota')).map((n) => n.textContent)).toEqual(['Primera', 'Segunda']);
  });

  it('agrega una nota con la hora de ahora', async () => {
    const fixture = await crear();
    base.ahora = () => '2026-12-21T11:00:00.000Z';
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#nueva-nota')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'Tercera' } }));
    fixture.detectChanges();
    (el.querySelector('#agregar-nota') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(Array.from(el.querySelectorAll('.texto-nota')).map((n) => n.textContent)).toEqual(['Primera', 'Segunda', 'Tercera']);
  });

  it('archiva y vuelve a la guardia (AMBO-249)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#archivar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#aviso-archivada')).toBeTruthy();
    expect(TestBed.inject(PacientesService).activas()).toEqual([]);
    (el.querySelector('#archivar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#aviso-archivada')).toBeNull();
  });

  it('borra con dos toques', async () => {
    const fixture = await crear();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#borrar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#borrar-ficha')?.textContent).toContain('Tocá de nuevo');
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(1);
    (el.querySelector('#borrar-ficha') as HTMLElement).click();
    await esperar();
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
    expect(navegar).toHaveBeenCalledWith(['/mi-guardia'], { replaceUrl: true });
  });

  it('muestra escalas y balances guardados (AMBO-252)', async () => {
    const pacientes = TestBed.inject(PacientesService);
    await pacientes.agregarEscala('x', { escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 15, maximo: 15, interpretacion: 'Leve' });
    await pacientes.agregarBalance('x', { ingresos: 2000, egresos: 1500, texto: '+500 ml' });
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('.escala-guardada')?.textContent).toContain('Glasgow: 15 de 15');
    expect(el.querySelector('.balance-guardado')?.textContent).toContain('+500 ml');
  });

  it('al alta convierte en caso anónimo y borra la ficha (AMBO-250)', async () => {
    const fixture = await crear();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#dar-alta') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.opcion-alta').length).toBe(3);
    (el.querySelector('.opcion-caso') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('revisá que las secciones');
    (el.querySelector('#confirmar-alta') as HTMLElement).click();
    await esperar();
    expect(base.cantidad(COLECCION_PACIENTES)).toBe(0);
    expect(base.cantidad(COLECCION_CASOS_ANONIMOS)).toBe(1);
    expect(navegar).toHaveBeenCalledWith(['/mi-guardia/casos'], { replaceUrl: true });
  });

  it('al alta puede archivar y queda en la ficha', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#dar-alta') as HTMLElement).click();
    fixture.detectChanges();
    (el.querySelector('.opcion-archivar') as HTMLElement).click();
    fixture.detectChanges();
    (el.querySelector('#confirmar-alta') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#aviso-archivada')).toBeTruthy();
    expect(el.querySelector('#dar-alta')).toBeNull();
  });

  it('cambia la prioridad y crea etiquetas propias (AMBO-260 y 262)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('La app no calcula riesgo');
    el.querySelector('#segmento-prioridad')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'media' } }));
    await esperar();
    el.querySelector('#nueva-etiqueta')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'Ayuno' } }));
    fixture.detectChanges();
    (el.querySelector('#crear-etiqueta') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    const f = (await TestBed.inject(PacientesService).leer('x'))!.datos;
    expect(f.prioridad).toBe('media');
    expect(f.etiquetas).toEqual(['Ayuno']);
    expect(el.querySelector('.etiqueta')?.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('ambo.guardia.etiquetas')!)).toEqual(['Ayuno']);
  });
});
