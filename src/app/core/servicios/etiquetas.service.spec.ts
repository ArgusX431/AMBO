import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { EtiquetasService } from './etiquetas.service';

describe('EtiquetasService (AMBO-262)', () => {
  beforeEach(() => localStorage.clear());

  it('crea, ordena y guarda en el teléfono', () => {
    const s = TestBed.inject(EtiquetasService);
    expect(s.crear('Ayuno')).toEqual([]);
    expect(s.crear('Aislamiento')).toEqual([]);
    expect(s.crear('ayuno')).toEqual(['Esa etiqueta ya existe.']);
    expect(s.etiquetas()).toEqual(['Aislamiento', 'Ayuno']);
    expect(JSON.parse(localStorage.getItem('ambo.guardia.etiquetas')!)).toEqual(['Aislamiento', 'Ayuno']);
    s.borrar('Ayuno');
    expect(s.etiquetas()).toEqual(['Aislamiento']);
  });

  it('lee lo guardado e ignora valores dañados', () => {
    localStorage.setItem('ambo.guardia.etiquetas', JSON.stringify(['Ayuno', 3]));
    expect(TestBed.inject(EtiquetasService).etiquetas()).toEqual(['Ayuno']);
  });
});
