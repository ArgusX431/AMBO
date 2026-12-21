import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ElementoBibliotecaPage } from './elemento-biblioteca.page';
import { DatosLocalesService } from '../../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../../core/datos/datos-locales-falso';
import { BibliotecaService } from '../../../../core/servicios/biblioteca.service';
import { resultadoVacio } from '../../../../core/modelos/biblioteca';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('ElementoBibliotecaPage (AMBO-266 a 269)', () => {
  let base: DatosLocalesFalso;

  function configurar(tipo: string, id: string) {
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ tipo, id }) } } },
      ],
    });
  }

  async function crear() {
    const fixture = TestBed.createComponent(ElementoBibliotecaPage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  const escribir = (el: HTMLElement, sel: string, valor: string) =>
    el.querySelector(sel)!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: valor } }));

  it('crea un diagnóstico con su enunciado y relaciones', async () => {
    configurar('diagnostico', 'nuevo');
    const biblioteca = TestBed.inject(BibliotecaService);
    await biblioteca.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: ['Valorar'] });
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    escribir(el, '.titulo', 'Dolor al movilizarse');
    escribir(el, '.rc', 'cirugía reciente');
    escribir(el, '.mp', 'refiere dolor\nfacies de dolor');
    fixture.detectChanges();
    expect(el.querySelector('.vista-previa')?.textContent).toBe('Dolor al movilizarse r/c cirugía reciente m/p refiere dolor y facies de dolor');
    el.querySelector('.relacion-intervencion')!.dispatchEvent(new CustomEvent('ionChange', { detail: { checked: true } }));
    (el.querySelector('#guardar-elemento') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#guardado')).toBeTruthy();
    const [d] = biblioteca.diagnosticos();
    expect(d.manifestadoPor).toEqual(['refiere dolor', 'facies de dolor']);
    expect(biblioteca.sugerencias(d.id).intervenciones.map((i) => i.titulo)).toEqual(['Manejo del dolor']);
  });

  it('muestra los problemas si falta algo', async () => {
    configurar('intervencion', 'nuevo');
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#guardar-elemento') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.textContent).toContain('Falta el título');
    expect(el.textContent).toContain('Cargá al menos una actividad');
  });

  it('edita un resultado y su escala', async () => {
    configurar('resultado', 'r1');
    await base.crear('biblioteca-resultados', 'r1', { ...resultadoVacio(), titulo: 'Control del dolor', indicadores: ['a'] });
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect((el.querySelector('.titulo') as unknown as { value: string }).value).toBe('Control del dolor');
    escribir(el, '.nivel-5', 'Sin dolor');
    (el.querySelector('#guardar-elemento') as HTMLElement).click();
    await esperar();
    const r = TestBed.inject(BibliotecaService).resultados()[0];
    expect(r.escala.find((n) => n.valor === 5)?.texto).toBe('Sin dolor');
  });
});
