import { describe, it, expect } from 'vitest';
import { armarEnlaceReporte } from './enlace-reporte';

describe('armarEnlaceReporte', () => {
  const enlace = armarEnlaceReporte('https://github.com/ArgusX431/AMBO/issues/new', 'ejemplo', {
    id: 'elec-clk',
    titulo: 'Cloruro de potasio concentrado',
    version: 3,
  });
  const url = new URL(enlace);

  it('apunta al formulario configurado', () => {
    expect(url.origin + url.pathname).toBe('https://github.com/ArgusX431/AMBO/issues/new');
  });

  it('el título ya trae el nombre y el id de la ficha', () => {
    expect(url.searchParams.get('title')).toBe('Error en la ficha "Cloruro de potasio concentrado" (elec-clk)');
  });

  it('el cuerpo trae id, paquete y versión', () => {
    const cuerpo = url.searchParams.get('body') ?? '';
    expect(cuerpo).toContain('**Id:** elec-clk');
    expect(cuerpo).toContain('**Paquete:** ejemplo');
    expect(cuerpo).toContain('**Versión:** 3');
  });
});
