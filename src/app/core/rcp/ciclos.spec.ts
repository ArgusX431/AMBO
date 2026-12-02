import { describe, it, expect } from 'vitest';
import { faseEnLatido, latidosDeVentilacion, tonoEnLatido } from './ciclos';

describe('ciclos de RCP (adulto 30:2)', () => {
  const vent = latidosDeVentilacion(110);

  it('la pausa de ventilación dura unos 4 segundos de latidos', () => {
    expect(vent).toBe(7);
    expect(latidosDeVentilacion(100)).toBe(7);
    expect(latidosDeVentilacion(120)).toBe(8);
  });

  it('cuenta de la compresión 1 a la 30 y después avisa las ventilaciones', () => {
    expect(faseEnLatido(0, 30, vent)).toEqual({ fase: 'compresiones', compresion: 1, ciclo: 1 });
    expect(faseEnLatido(29, 30, vent)).toEqual({ fase: 'compresiones', compresion: 30, ciclo: 1 });
    expect(faseEnLatido(30, 30, vent)).toEqual({ fase: 'ventilaciones', compresion: 0, ciclo: 1 });
    expect(faseEnLatido(30 + vent - 1, 30, vent).fase).toBe('ventilaciones');
  });

  it('después de ventilar empieza el ciclo siguiente', () => {
    expect(faseEnLatido(30 + vent, 30, vent)).toEqual({ fase: 'compresiones', compresion: 1, ciclo: 2 });
    expect(faseEnLatido(5 * (30 + vent), 30, vent)).toEqual({ fase: 'compresiones', compresion: 1, ciclo: 6 });
  });

  it('suena distinto al empezar a ventilar y queda en silencio durante la pausa', () => {
    expect(tonoEnLatido(29, 30, vent)).toBe('normal');
    expect(tonoEnLatido(30, 30, vent)).toBe('aviso');
    expect(tonoEnLatido(31, 30, vent)).toBe('silencio');
    expect(tonoEnLatido(30 + vent, 30, vent)).toBe('normal');
  });

  it('antes del primer latido no hay compresiones contadas', () => {
    expect(faseEnLatido(-1, 30, vent)).toEqual({ fase: 'compresiones', compresion: 0, ciclo: 1 });
  });
});
