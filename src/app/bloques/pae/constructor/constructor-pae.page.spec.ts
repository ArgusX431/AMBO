import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ConstructorPaePage } from './constructor-pae.page';
import { DatosLocalesService } from '../../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../../core/datos/datos-locales-falso';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { BibliotecaService } from '../../../core/servicios/biblioteca.service';
import { PaeService } from '../../../core/servicios/pae.service';
import { datosVacios } from '../../../core/modelos/paciente';
import { diagnosticoVacio, resultadoVacio } from '../../../core/modelos/biblioteca';
import { ENTREGADOR } from '../../../core/servicios/archivos.service';
import { textoDePdf } from '../../../core/utilidades/pdf';

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('ConstructorPaePage (AMBO-276 a 279)', () => {
  let base: DatosLocalesFalso;
  let paeId = '';
  let diagnosticoId = '';
  let entregados: { nombre: string; bytes: Uint8Array }[];

  beforeEach(async () => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    entregados = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        {
          provide: ENTREGADOR,
          useValue: {
            entregar: async (nombre: string, bytes: Uint8Array) => {
              entregados.push({ nombre, bytes });
              return 'descargado';
            },
          },
        },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => paeId } } } },
      ],
    });
    const pacientes = TestBed.inject(PacientesService);
    const f = await pacientes.crear({
      ...datosVacios(),
      identificador: 'JP',
      sector: 'UTI',
      cama: '4',
      edad: 70,
      sexo: 'M',
      secciones: { ...datosVacios().secciones, alergias: 'Penicilina' },
    });
    if (!f.ok) throw new Error('no creó');
    await pacientes.agregarEscala(f.registro.id, { escalaId: 'eva-dolor', titulo: 'EVA', puntaje: 7, maximo: 10, interpretacion: 'Intenso' });
    await pacientes.agregarNota(f.registro.id, 'Se coloca analgesia indicada');

    const biblioteca = TestBed.inject(BibliotecaService);
    const d = await biblioteca.guardarDiagnostico({ ...diagnosticoVacio(), titulo: 'Dolor', relacionadoCon: ['cirugía'], manifestadoPor: ['EVA 7'] });
    const r = await biblioteca.guardarResultado({ ...resultadoVacio(), titulo: 'Control del dolor', indicadores: ['Refiere alivio'] });
    const i = await biblioteca.guardarIntervencion({ titulo: 'Manejo del dolor', actividades: ['Valorar con EVA'] });
    if (!d.ok || !r.ok || !i.ok) throw new Error('no guardó');
    diagnosticoId = d.id;
    await biblioteca.guardarRelacion(d.id, { resultados: [r.id], intervenciones: [i.id] });

    paeId = await TestBed.inject(PaeService).crear(f.registro.id);
  });

  async function crear() {
    const fixture = TestBed.createComponent(ConstructorPaePage);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  function irA(fixture: { detectChanges: () => void; nativeElement: HTMLElement }, paso: string) {
    fixture.nativeElement.querySelector('ion-segment[aria-label="Paso del PAE"]')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: paso } }));
    fixture.detectChanges();
  }

  const elegir = (el: Element, valor: unknown) => el.dispatchEvent(new CustomEvent('ionChange', { detail: { value: valor, checked: true } }));
  const leerPae = async () => (await TestBed.inject(PaeService).leer(paeId))!.datos;

  it('precarga la valoración con la ficha y sus escalas (AMBO-276)', async () => {
    const el: HTMLElement = (await crear()).nativeElement;
    expect(el.querySelector('#valoracion-paciente')?.textContent).toContain('JP · 70 años · M');
    expect(el.querySelector('#valoracion-alergias')?.textContent).toBe('Penicilina');
    expect(el.querySelector('.escala-valoracion')?.textContent).toContain('EVA: 7 de 10 (Intenso)');
  });

  it('agrega diagnósticos de la biblioteca y de Omaha indicando el sistema (AMBO-277)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    irA(fixture, 'diagnostico');
    elegir(el.querySelector('#diagnostico-biblioteca')!, diagnosticoId);
    (el.querySelector('#agregar-diagnostico') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    elegir(el.querySelector('#origen-diagnostico')!, 'omaha');
    fixture.detectChanges();
    elegir(el.querySelector('#problema-omaha')!, 'omaha-pain');
    el.querySelector('#rc-omaha')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'herida quirúrgica' } }));
    el.querySelector('#mp-omaha')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'expresión de dolor' } }));
    (el.querySelector('#agregar-diagnostico') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    const sistemas = Array.from(el.querySelectorAll('.item-diagnostico .sistema')).map((s) => s.textContent);
    expect(sistemas).toEqual(['Sistema: formato NANDA, de tu biblioteca personal', 'Sistema: Omaha']);
    expect((await leerPae()).items.map((i) => i.diagnostico.sistema)).toEqual(['NANDA', 'Omaha']);
  });

  it('planifica con las relaciones guardadas y evalúa (AMBO-278 y 279)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    irA(fixture, 'diagnostico');
    elegir(el.querySelector('#diagnostico-biblioteca')!, diagnosticoId);
    (el.querySelector('#agregar-diagnostico') as HTMLElement).click();
    await esperar();

    irA(fixture, 'planificacion');
    (el.querySelector('.usar-sugeridos') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    elegir(el.querySelector('.puntaje-inicial')!, 2);
    await esperar();
    elegir(el.querySelector('.puntaje-meta')!, 4);
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('.completo')?.textContent).toContain('Plan completo');
    let item = (await leerPae()).items[0];
    expect(item.resultado?.titulo).toBe('Control del dolor');
    expect(item.intervenciones.map((i) => i.titulo)).toEqual(['Manejo del dolor']);

    irA(fixture, 'ejecucion');
    expect(el.querySelector('.candidato')?.textContent).toContain('Se coloca analgesia indicada');
    elegir(el.querySelector('.candidato')!, true);
    await esperar();
    elegir(el.querySelector('.puntaje-evaluacion')!, 4);
    await esperar();
    fixture.detectChanges();
    const puntajes = el.querySelector('.puntajes')?.textContent?.replace(/\s+/g, ' ');
    expect(puntajes).toContain('Inicial: 2 · Sustancialmente comprometido');
    expect(puntajes).toContain('Meta: 4 · Levemente comprometido');
    expect(puntajes).toContain('Evaluación: 4 · Levemente comprometido');
    expect(el.querySelector('.logro')?.textContent).toContain('Se alcanzó la meta');
    item = (await leerPae()).items[0];
    expect(item.puntajeEvaluacion).toBe(4);
    expect((await leerPae()).ejecucion.map((e) => e.texto)).toEqual(['Se coloca analgesia indicada']);
  });

  it('exporta el PDF anónimo y el completo solo con confirmación (AMBO-280 y 281)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#pdf-anonimo') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(entregados[0].nombre).toBe('pae-anonimo.pdf');
    const anonimo = textoDePdf(entregados[0].bytes);
    expect(anonimo).toContain('Paciente A');
    expect(anonimo).not.toContain('JP ');
    expect(anonimo).not.toContain('UTI');

    (el.querySelector('#pdf-completo') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(entregados.length).toBe(1);
    expect(el.querySelector('#mensaje-exportar')?.textContent).toContain('tildá la confirmación');

    el.querySelector('#confirmar-completo')!.dispatchEvent(new CustomEvent('ionChange', { detail: { checked: true } }));
    fixture.detectChanges();
    (el.querySelector('#pdf-completo') as HTMLElement).click();
    await esperar();
    expect(entregados[1].nombre).toBe('pae-jp.pdf');
    expect(textoDePdf(entregados[1].bytes)).toContain('confidencial');
  });

  it('guarda una copia anónima como caso de estudio (AMBO-283)', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    (el.querySelector('#guardar-caso') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('#mensaje-exportar')?.textContent).toContain('copia anónima');
    const planes = TestBed.inject(PaeService).planes();
    expect(planes.filter((p) => p.datos.caso).length).toBe(1);
  });

  it('desde un caso ficticio arranca con Omaha y muestra el caso (AMBO-308)', async () => {
    paeId = await TestBed.inject(PaeService).crearDesdeCaso({
      id: 'caso-x',
      modulo: 'estudio',
      titulo: 'Caso de prueba',
      categoria: 'Clínica médica',
      sinonimos: [],
      avisos: [],
      cuerpo: [{ titulo: 'Situación', puntos: ['Ingresa por dolor.'] }],
      fuente: 'x',
      autor: 'Equipo Ambo',
      revisor: null,
      fecha: '2026-12-21',
      version: 1,
    } as never);
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#aviso-caso')?.textContent).toContain('Caso de prueba');
    expect((el.querySelector('#datos-valoracion') as unknown as { value: string }).value).toContain('Ingresa por dolor.');
    irA(fixture, 'diagnostico');
    expect(el.querySelector('#problema-omaha')).toBeTruthy();
  });
});
