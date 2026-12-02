import { describe, it, expect } from 'vitest';
import { calcularFrecuencia } from './contador-frecuencia';
import { MedicionGoteo } from './contador-goteo';

describe('calcularFrecuencia', () => {
  it('5 toques en 15 s son 20 por minuto', () => {
    const calculo = calcularFrecuencia(5, 15, 'respiratoria');
    expect(calculo.ok && calculo.resultado.texto).toBe('20');
    expect(calculo.ok && calculo.resultado.unidad).toBe('respiraciones/min');
  });

  it('frecuencia cardíaca: 36 latidos en 30 s son 72 latidos/min', () => {
    const calculo = calcularFrecuencia(36, 30, 'cardiaca');
    expect(calculo.ok && calculo.resultado.texto).toBe('72');
  });

  it('con menos de 60 s sugiere medir un minuto si el ritmo es irregular', () => {
    expect(calcularFrecuencia(5, 15, 'cardiaca').ok && calcularFrecuencia(5, 15, 'cardiaca')).toMatchObject({
      resultado: { avisos: ['Si el ritmo es irregular, medí durante 60 segundos.'] },
    });
    const minuto = calcularFrecuencia(70, 60, 'cardiaca');
    expect(minuto.ok && minuto.resultado.avisos).toBeUndefined();
  });

  it('sin toques o sin tiempo no hay resultado', () => {
    expect(calcularFrecuencia(0, 15, 'respiratoria').ok).toBe(false);
    expect(calcularFrecuencia(5, 0, 'respiratoria').ok).toBe(false);
  });

  it('usa la misma medición de tiempo que el contador de goteo', () => {
    const medicion = new MedicionGoteo(15);
    medicion.iniciar(0);
    for (let i = 1; i <= 5; i++) medicion.tocar(i * 2_500);
    const e = medicion.estado(15_000);
    expect(calcularFrecuencia(e.toques, e.transcurrido, 'respiratoria').ok).toBe(true);
  });
});
