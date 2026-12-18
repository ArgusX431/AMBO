import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CortopunzantePage, PARA_SABER_MAS, PASOS_INMEDIATOS } from './cortopunzante.page';
import cortopunzante from '../../../../assets/contenido/cortopunzante.json';

describe('CortopunzantePage (AMBO-228)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function abrir(): HTMLElement {
    const fixture = TestBed.createComponent(CortopunzantePage);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra los pasos inmediatos numerados, empezando por lavar con agua y jabón', () => {
    const pasos = abrir().querySelectorAll('.paso-inmediato');
    expect(pasos.length).toBe(PASOS_INMEDIATOS.length);
    expect(pasos[0].textContent).toContain('agua y jabón');
  });

  it('pide avisar, consultar de urgencia y hacer la denuncia a la ART', () => {
    const texto = abrir().textContent ?? '';
    expect(texto).toContain('Avisar enseguida');
    expect(texto).toContain('urgencia');
    expect(texto).toContain('ART');
  });

  it('no trae dosis ni nombres de medicamentos', () => {
    expect(abrir().textContent).not.toMatch(/\d+\s*(mg|ml|mL|comprimidos)/);
  });

  it('cita las fuentes', () => {
    expect(abrir().querySelector('.fuente')?.textContent).toContain('CDC');
  });

  it('enlaza a las fichas para saber más, y todas existen (AMBO-229)', () => {
    expect(abrir().querySelectorAll('.saber-mas-enlace').length).toBe(PARA_SABER_MAS.length);
    const ids = cortopunzante.fichas.map((f) => f.id);
    for (const e of PARA_SABER_MAS) expect(ids).toContain(e.ruta.split('/').pop());
  });
});
