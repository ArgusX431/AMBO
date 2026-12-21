/**
 * Gasometría arterial: valores de referencia (AMBO-174) y asistente de interpretación paso a paso (AMBO-175).
 * Es una guía para estudiar: la interpretación la hace el equipo médico con la clínica del paciente.
 */
import { formatearNumero } from '../utilidades/numeros';

export const FUENTE_MED_CRIT =
  'Sánchez Díaz J. S. y col., "Interpretación de gasometrías: solo tres pasos, solo tres fórmulas", Medicina Crítica 2018;32(3):156-159';
export const FUENTE_MEDLINEPLUS = 'MedlinePlus en español, "Gasometría arterial"';
export const FUENTE_MSD = 'Manual MSD versión para profesionales, "Trastornos del equilibrio ácido-base"';

export const URL_MED_CRIT = 'https://www.medigraphic.com/pdfs/medcri/ti-2018/ti183h.pdf';
export const URL_MEDLINEPLUS = 'https://medlineplus.gov/spanish/ency/article/003855.htm';
export const URL_MSD =
  'https://www.msdmanuals.com/es/professional/nefrolog%C3%ADa/regulaci%C3%B3n-y-trastornos-del-equilibrio-%C3%A1cido-base/trastornos-del-equilibrio-%C3%A1cido-base';

export type ParametroGas = 'ph' | 'paco2' | 'hco3' | 'pao2' | 'eb';

export interface ValorReferencia {
  id: ParametroGas;
  nombre: string;
  unidad: string;
  min: number;
  max: number;
  fuente: string;
  url: string;
}

/** Valores de referencia en sangre arterial, a nivel del mar, en adultos (AMBO-174). */
export const VALORES_GASOMETRIA: ValorReferencia[] = [
  { id: 'ph', nombre: 'pH', unidad: '', min: 7.35, max: 7.45, fuente: FUENTE_MED_CRIT, url: URL_MED_CRIT },
  { id: 'paco2', nombre: 'PaCO₂', unidad: 'mmHg', min: 35, max: 45, fuente: FUENTE_MED_CRIT, url: URL_MED_CRIT },
  { id: 'hco3', nombre: 'HCO₃⁻', unidad: 'mmol/L', min: 22, max: 28, fuente: FUENTE_MEDLINEPLUS, url: URL_MEDLINEPLUS },
  { id: 'pao2', nombre: 'PaO₂', unidad: 'mmHg', min: 75, max: 100, fuente: FUENTE_MEDLINEPLUS, url: URL_MEDLINEPLUS },
  { id: 'eb', nombre: 'Exceso de base', unidad: 'mmol/L', min: -2, max: 2, fuente: FUENTE_MED_CRIT, url: URL_MED_CRIT },
];

export const AVISOS_GASOMETRIA = [
  'Guía para estudiar: la interpretación y la conducta las decide el equipo médico con la clínica del paciente.',
  'Los valores de referencia cambian un poco entre laboratorios, y la PaO₂ baja con la altura.',
];

/** Tolerancia de las fórmulas de compensación (± 2), como en la fórmula de Winter. */
const TOLERANCIA = 2;

export interface Gasometria {
  ph: number;
  paco2: number;
  hco3: number;
  pao2?: number | null;
  eb?: number | null;
}

export interface PasoInterpretacion {
  titulo: string;
  texto: string;
}

export interface Interpretacion {
  /** "Acidosis respiratoria", "Alcalosis metabólica", etc. */
  trastorno: string;
  compensacion: string;
  pasos: PasoInterpretacion[];
}

const ref = (id: ParametroGas) => VALORES_GASOMETRIA.find((v) => v.id === id)!;
const n = (v: number, d = 1) => formatearNumero(v, d);

export function problemasDeGasometria(g: Partial<Record<ParametroGas, number | null>>): string[] {
  const p: string[] = [];
  if (g.ph == null) p.push('Falta el pH.');
  else if (g.ph < 6.8 || g.ph > 7.8) p.push('Revisá el pH: tiene que estar entre 6,8 y 7,8.');
  if (g.paco2 == null) p.push('Falta la PaCO₂.');
  else if (g.paco2 < 10 || g.paco2 > 150) p.push('Revisá la PaCO₂: tiene que estar entre 10 y 150 mmHg.');
  if (g.hco3 == null) p.push('Falta el HCO₃⁻.');
  else if (g.hco3 < 2 || g.hco3 > 60) p.push('Revisá el HCO₃⁻: tiene que estar entre 2 y 60 mmol/L.');
  if (g.pao2 != null && (g.pao2 < 10 || g.pao2 > 700)) p.push('Revisá la PaO₂: tiene que estar entre 10 y 700 mmHg.');
  if (g.eb != null && (g.eb < -40 || g.eb > 40)) p.push('Revisá el exceso de base: tiene que estar entre −40 y 40.');
  return p;
}

/** Compara con un rango esperado y dice si sobra, falta o está bien. */
function comparar(valor: number, min: number, max: number): 'bajo' | 'dentro' | 'alto' {
  if (valor < min) return 'bajo';
  if (valor > max) return 'alto';
  return 'dentro';
}

/** Interpreta paso a paso: pH, trastorno primario y compensación (AMBO-175). */
export function interpretarGasometria(g: Gasometria): Interpretacion {
  const pH = ref('ph');
  const co2 = ref('paco2');
  const bic = ref('hco3');
  const pasos: PasoInterpretacion[] = [];

  // Paso 1: pH
  const estadoPh = comparar(g.ph, pH.min, pH.max);
  pasos.push({
    titulo: '1. pH',
    texto:
      estadoPh === 'bajo'
        ? `pH ${n(g.ph, 2)}: menor que ${n(pH.min, 2)}, hay acidemia.`
        : estadoPh === 'alto'
          ? `pH ${n(g.ph, 2)}: mayor que ${n(pH.max, 2)}, hay alcalemia.`
          : `pH ${n(g.ph, 2)}: dentro de ${n(pH.min, 2)} a ${n(pH.max, 2)}.`,
  });

  // Paso 2: componente respiratorio y metabólico
  const estadoCo2 = comparar(g.paco2, co2.min, co2.max);
  const estadoBic = comparar(g.hco3, bic.min, bic.max);
  const textoCo2 = { bajo: 'baja (tiende a alcalosis)', dentro: 'normal', alto: 'alta (tiende a acidosis)' }[estadoCo2];
  const textoBic = { bajo: 'bajo (tiende a acidosis)', dentro: 'normal', alto: 'alto (tiende a alcalosis)' }[estadoBic];
  pasos.push({ titulo: '2. Respiratorio', texto: `PaCO₂ ${n(g.paco2)} mmHg: ${textoCo2} (referencia ${co2.min} a ${co2.max}).` });
  pasos.push({ titulo: '3. Metabólico', texto: `HCO₃⁻ ${n(g.hco3)} mmol/L: ${textoBic} (referencia ${bic.min} a ${bic.max}).` });

  let trastorno: string;
  let compensacion = '';
  if (estadoPh === 'bajo') {
    const resp = estadoCo2 === 'alto';
    const met = estadoBic === 'bajo';
    trastorno = resp && met ? 'Acidosis mixta: respiratoria y metabólica' : resp ? 'Acidosis respiratoria' : met ? 'Acidosis metabólica' : 'Acidemia sin un componente claro';
    if (resp && !met) compensacion = compensacionRespiratoria(g, 'acidosis');
    else if (met && !resp) compensacion = compensacionMetabolica(g, 'acidosis');
  } else if (estadoPh === 'alto') {
    const resp = estadoCo2 === 'bajo';
    const met = estadoBic === 'alto';
    trastorno = resp && met ? 'Alcalosis mixta: respiratoria y metabólica' : resp ? 'Alcalosis respiratoria' : met ? 'Alcalosis metabólica' : 'Alcalemia sin un componente claro';
    if (resp && !met) compensacion = compensacionRespiratoria(g, 'alcalosis');
    else if (met && !resp) compensacion = compensacionMetabolica(g, 'alcalosis');
  } else if (estadoCo2 === 'dentro' && estadoBic === 'dentro') {
    trastorno = 'Sin trastorno ácido-base en estos valores';
  } else {
    ({ trastorno, compensacion } = phNormalConValoresAlterados(g.ph, estadoCo2, estadoBic));
  }

  pasos.push({ titulo: '4. Trastorno principal', texto: trastorno + '.' });
  if (compensacion) pasos.push({ titulo: '5. Compensación', texto: compensacion });

  if (g.pao2 != null) {
    const o2 = ref('pao2');
    pasos.push({
      titulo: 'Oxigenación',
      texto:
        g.pao2 < o2.min
          ? `PaO₂ ${n(g.pao2, 0)} mmHg: por debajo de ${o2.min}. Tené en cuenta el oxígeno que recibe y la altura.`
          : `PaO₂ ${n(g.pao2, 0)} mmHg: no está por debajo de ${o2.min}. Tené en cuenta el oxígeno que recibe.`,
    });
  }
  if (g.eb != null) {
    const eb = ref('eb');
    const e = comparar(g.eb, eb.min, eb.max);
    pasos.push({
      titulo: 'Exceso de base',
      texto:
        e === 'bajo'
          ? `${n(g.eb)}: déficit de base, acompaña a la acidosis metabólica.`
          : e === 'alto'
            ? `${n(g.eb)}: exceso de base, acompaña a la alcalosis metabólica.`
            : `${n(g.eb)}: dentro de ${eb.min} a +${eb.max}.`,
    });
  }
  return { trastorno, compensacion, pasos };
}

/**
 * pH normal con PaCO₂ o HCO₃⁻ alterados. Si los dos van para el mismo lado, puede ser un trastorno compensado
 * (el lado del pH respecto de 7,40 orienta cuál es el primario) o uno mixto. Si van para lados opuestos, es mixto.
 */
function phNormalConValoresAlterados(
  ph: number,
  co2: 'bajo' | 'dentro' | 'alto',
  bic: 'bajo' | 'dentro' | 'alto',
): { trastorno: string; compensacion: string } {
  const nota = 'La compensación casi nunca lleva el pH del todo a lo normal: con la clínica se decide si es un trastorno compensado o dos a la vez.';
  if (co2 === 'alto' && bic === 'alto') {
    return {
      trastorno: ph < 7.4 ? 'Acidosis respiratoria compensada, o acidosis respiratoria con alcalosis metabólica' : 'Alcalosis metabólica compensada, o alcalosis metabólica con acidosis respiratoria',
      compensacion: nota,
    };
  }
  if (co2 === 'bajo' && bic === 'bajo') {
    return {
      trastorno: ph < 7.4 ? 'Acidosis metabólica compensada, o acidosis metabólica con alcalosis respiratoria' : 'Alcalosis respiratoria compensada, o alcalosis respiratoria con acidosis metabólica',
      compensacion: nota,
    };
  }
  if ((co2 === 'alto' && bic === 'bajo') || (co2 === 'bajo' && bic === 'alto')) {
    return {
      trastorno: 'Trastorno mixto: los componentes respiratorio y metabólico tiran para lados opuestos',
      compensacion: 'Con PaCO₂ y HCO₃⁻ alterados en sentidos opuestos y pH normal, los dos trastornos se están contrarrestando.',
    };
  }
  return {
    trastorno: 'Un solo valor alterado con pH normal',
    compensacion: 'Revisá que la muestra y los datos estén bien, y miralo con la clínica.',
  };
}

/** Acidosis o alcalosis metabólica: PaCO₂ esperada (Winter para la acidosis; 0,7 × HCO₃⁻ + 21 para la alcalosis). */
function compensacionMetabolica(g: Gasometria, tipo: 'acidosis' | 'alcalosis'): string {
  const esperada = tipo === 'acidosis' ? 1.5 * g.hco3 + 8 : 0.7 * g.hco3 + 21;
  const min = esperada - TOLERANCIA;
  const max = esperada + TOLERANCIA;
  const formula = tipo === 'acidosis' ? '(1,5 × HCO₃⁻) + 8 ± 2' : '(0,7 × HCO₃⁻) + 21 ± 2';
  const base = `PaCO₂ esperada = ${formula} = ${n(min)} a ${n(max)} mmHg. `;
  const c = comparar(g.paco2, min, max);
  if (c === 'dentro') return base + 'La PaCO₂ medida está en ese rango: compensación respiratoria adecuada.';
  if (c === 'alto') return base + 'La PaCO₂ medida es más alta: puede haber además una acidosis respiratoria.';
  return base + 'La PaCO₂ medida es más baja: puede haber además una alcalosis respiratoria.';
}

/**
 * Acidosis o alcalosis respiratoria: HCO₃⁻ esperado por cada 10 mmHg de cambio de PaCO₂ desde 40.
 * Acidosis: sube 1 a 2 (aguda) o 3 a 4 (crónica). Alcalosis: baja 1 a 2 (aguda) o 4 a 5 (crónica). Con ± 2 de tolerancia.
 */
function compensacionRespiratoria(g: Gasometria, tipo: 'acidosis' | 'alcalosis'): string {
  const delta = Math.abs(g.paco2 - 40) / 10;
  const signo = tipo === 'acidosis' ? 1 : -1;
  const [ag1, ag2, cr1, cr2] = tipo === 'acidosis' ? [1, 2, 3, 4] : [1, 2, 4, 5];
  const rango = (a: number, b: number) => {
    const x = 24 + signo * a * delta;
    const y = 24 + signo * b * delta;
    return [Math.min(x, y) - TOLERANCIA, Math.max(x, y) + TOLERANCIA] as const;
  };
  const aguda = rango(ag1, ag2);
  const cronica = rango(cr1, cr2);
  const base = `HCO₃⁻ esperado: ${n(aguda[0])} a ${n(aguda[1])} si es aguda, ${n(cronica[0])} a ${n(cronica[1])} si es crónica. `;
  const h = g.hco3;
  const enAguda = h >= aguda[0] && h <= aguda[1];
  const enCronica = h >= cronica[0] && h <= cronica[1];
  if (enAguda && enCronica) return base + 'El HCO₃⁻ medido entra en los dos rangos: puede ser aguda o crónica, según la clínica.';
  if (enAguda) return base + 'El HCO₃⁻ medido corresponde a un cuadro agudo, todavía sin compensación renal.';
  if (enCronica) return base + 'El HCO₃⁻ medido corresponde a un cuadro crónico, con compensación renal.';
  // Fuera de los dos rangos.
  const entre = tipo === 'acidosis' ? h > aguda[1] && h < cronica[0] : h < aguda[0] && h > cronica[1];
  if (entre) return base + 'El HCO₃⁻ medido está entre los dos: compensación renal en curso.';
  const masMetabolicaAcida = tipo === 'acidosis' ? h < aguda[0] : h < cronica[0];
  return (
    base +
    (masMetabolicaAcida
      ? 'El HCO₃⁻ medido es más bajo de lo esperado: puede haber además una acidosis metabólica.'
      : 'El HCO₃⁻ medido es más alto de lo esperado: puede haber además una alcalosis metabólica.')
  );
}
