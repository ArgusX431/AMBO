import { describe, it, expect } from 'vitest';
import { PACIENTES_RCP, PacienteRcp, ReanimadoresRcp, pautaRcp } from '../modelos/rcp';
import { BPM_MAX, BPM_MIN, Metronomo } from './metronomo';
import { faseEnLatido, latidosDeVentilacion, tonoEnLatido } from './ciclos';
import { SEGUNDOS_ENTRE_VENTILACIONES, ventilacionesHasta } from './via-aerea';

/**
 * Tests del metrónomo y de los ciclos en los 4 escenarios (AMBO-98):
 * adulto con 1 y con 2 o más reanimadores, pediátrico con 1 y con 2 o más.
 * El pediátrico se prueba en niño y en lactante, que usan la misma relación.
 */
const ESCENARIOS: { paciente: PacienteRcp; reanimadores: ReanimadoresRcp; relacion: string }[] = [
  { paciente: 'adulto', reanimadores: 1, relacion: '30:2' },
  { paciente: 'adulto', reanimadores: 2, relacion: '30:2' },
  { paciente: 'nino', reanimadores: 1, relacion: '30:2' },
  { paciente: 'nino', reanimadores: 2, relacion: '15:2' },
  { paciente: 'lactante', reanimadores: 1, relacion: '30:2' },
  { paciente: 'lactante', reanimadores: 2, relacion: '15:2' },
];

describe('Los 4 escenarios de RCP', () => {
  for (const { paciente, reanimadores, relacion } of ESCENARIOS) {
    describe(`${paciente} con ${reanimadores === 1 ? '1 reanimador' : '2 o más'}`, () => {
      const { compresiones } = pautaRcp(paciente, reanimadores);
      const vent = latidosDeVentilacion(110);

      it(`la relación es ${relacion}`, () => {
        expect(pautaRcp(paciente, reanimadores).relacion).toBe(relacion);
      });

      it('avisa las ventilaciones justo después de la última compresión del ciclo', () => {
        expect(faseEnLatido(compresiones - 1, compresiones, vent)).toMatchObject({ fase: 'compresiones', compresion: compresiones });
        expect(faseEnLatido(compresiones, compresiones, vent).fase).toBe('ventilaciones');
        expect(tonoEnLatido(compresiones, compresiones, vent)).toBe('aviso');
      });

      it('en 10 ciclos cuenta exactamente 10 × N compresiones y 10 pausas', () => {
        const largo = compresiones + vent;
        let comp = 0;
        let pausas = 0;
        for (let i = 0; i < 10 * largo; i++) {
          if (tonoEnLatido(i, compresiones, vent) === 'normal') comp++;
          if (tonoEnLatido(i, compresiones, vent) === 'aviso') pausas++;
        }
        expect(comp).toBe(10 * compresiones);
        expect(pausas).toBe(10);
      });

      it('con vía aérea avanzada no hay pausas y ventila al intervalo del paciente', () => {
        const intervalo = SEGUNDOS_ENTRE_VENTILACIONES[paciente];
        // En 1 minuto a 120 por minuto: adulto 10 ventilaciones, pediatría 20.
        expect(ventilacionesHasta(120, 120, intervalo)).toBe(60 / intervalo);
      });
    });
  }

  it('cubre todos los pacientes', () => {
    expect(new Set(ESCENARIOS.map((e) => e.paciente))).toEqual(new Set(PACIENTES_RCP));
  });
});

describe('Metrónomo en todo el rango', () => {
  for (const bpm of [BPM_MIN, 105, 110, 115, BPM_MAX]) {
    it(`${bpm} por minuto: intervalos iguales durante 10 minutos`, () => {
      const metronomo = new Metronomo(bpm);
      metronomo.iniciar(0);
      const tiempos: number[] = [];
      for (let ahora = 0; ahora <= 600; ahora += 0.025) {
        tiempos.push(...metronomo.programarHasta(ahora + 0.1).map((l) => l.tiempo));
      }
      const periodo = 60 / bpm;
      const maximoDesvio = Math.max(...tiempos.slice(1).map((t, i) => Math.abs(t - tiempos[i] - periodo)));
      expect(maximoDesvio).toBeLessThan(1e-9);
      expect(tiempos[bpm * 10]).toBeCloseTo(600, 9);
    });
  }
});
