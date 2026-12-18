/**
 * ECG: biblioteca de ritmos (AMBO-290). Material de estudio con palabras propias.
 * No interpreta trazados de pacientes (sin IA diagnóstica) y no indica tratamientos ni dosis.
 */

export const GRUPOS_RITMO = ['Sinusales', 'Auriculares', 'Ventriculares', 'Bloqueos AV', 'Paro'] as const;
export type GrupoRitmo = (typeof GRUPOS_RITMO)[number];

/** Parámetros con los que se dibuja el trazado ilustrativo. */
export interface ParametrosTrazado {
  /** Latidos por minuto (ventriculares). */
  frecuencia: number;
  /** Cuánto varía el intervalo entre latidos: 0 regular, 0.3 muy irregular. */
  irregularidad: number;
  ondaP: 'normal' | 'ausente' | 'fibrilatoria' | 'aleteo';
  qrsAncho: boolean;
  /** Intervalo PR en segundos. */
  pr: number;
  patron?: 'fv' | 'asistolia' | 'mobitz1' | 'mobitz2' | 'bav3' | 'extrasistoles' | 'arritmia-sinusal';
}

export interface RitmoEcg {
  id: string;
  nombre: string;
  grupo: GrupoRitmo;
  /** Qué lo caracteriza, en una frase. */
  resumen: string;
  frecuencia: string;
  regularidad: string;
  ondaP: string;
  qrs: string;
  /** Lo que conviene mirar para reconocerlo. */
  claves: string[];
  /** Si es un ritmo que requiere avisar de inmediato. */
  urgente: boolean;
  trazado: ParametrosTrazado;
  /** Página de la fuente para este ritmo. Si no hay una propia, el índice de diagnósticos. */
  fuente?: { texto: string; url: string };
}

const INDICE_LITFL = { texto: 'LITFL, índice de diagnósticos', url: 'https://litfl.com/ecg-library/diagnosis/' };

/** Fuente de un ritmo: la propia si existe, si no el índice de diagnósticos. */
export function fuenteDe(r: RitmoEcg): { texto: string; url: string } {
  return r.fuente ?? INDICE_LITFL;
}

export const FUENTE_ECG = {
  texto: 'Life in the Fast Lane (LITFL), ECG Library',
  enlaces: [
    { texto: 'ECG Library (LITFL)', url: 'https://litfl.com/ecg-library/' },
    { texto: 'Diagnósticos de la ECG Library (LITFL)', url: 'https://litfl.com/ecg-library/diagnosis/' },
  ],
  revisado: '2026-12-18',
};

export const RITMOS_ECG: RitmoEcg[] = [
  {
    id: 'sinusal',
    nombre: 'Ritmo sinusal',
    grupo: 'Sinusales',
    resumen: 'El ritmo normal: cada latido nace en el nódulo sinusal.',
    frecuencia: 'Entre 60 y 100 por minuto',
    regularidad: 'Regular',
    ondaP: 'Una onda P antes de cada QRS, todas iguales',
    qrs: 'Angosto',
    claves: ['Cada P va seguida de un QRS', 'El PR es constante', 'Distancia igual entre latidos'],
    urgente: false,
    trazado: { frecuencia: 75, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.16 },
  },
  {
    id: 'bradicardia-sinusal',
    nombre: 'Bradicardia sinusal',
    grupo: 'Sinusales',
    resumen: 'Ritmo sinusal más lento de lo normal.',
    frecuencia: 'Menos de 60 por minuto',
    regularidad: 'Regular',
    ondaP: 'Normal, antes de cada QRS',
    qrs: 'Angosto',
    claves: ['Igual que el sinusal, pero con más espacio entre latidos', 'Mirar cómo está la persona: puede ser normal en deportistas o durante el sueño'],
    urgente: false,
    trazado: { frecuencia: 48, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.16 },
  },
  {
    id: 'taquicardia-sinusal',
    nombre: 'Taquicardia sinusal',
    grupo: 'Sinusales',
    resumen: 'Ritmo sinusal más rápido de lo normal, casi siempre como respuesta a algo (fiebre, dolor, ansiedad, hipovolemia).',
    frecuencia: 'Más de 100 por minuto',
    regularidad: 'Regular',
    ondaP: 'Normal, antes de cada QRS (a frecuencias altas puede acercarse a la T anterior)',
    qrs: 'Angosto',
    claves: ['Buscar la causa', 'La P sigue estando antes de cada QRS'],
    urgente: false,
    trazado: { frecuencia: 120, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.14 },
  },
  {
    id: 'arritmia-sinusal',
    nombre: 'Arritmia sinusal',
    grupo: 'Sinusales',
    resumen: 'Ritmo sinusal cuya frecuencia sube y baja con la respiración. Suele ser normal, sobre todo en gente joven.',
    frecuencia: 'En general entre 60 y 100 por minuto, variando',
    regularidad: 'Irregular, pero de forma cíclica: se acelera y se enlentece',
    ondaP: 'Normal y siempre igual, antes de cada QRS',
    qrs: 'Angosto',
    claves: ['La distancia entre P varía más de 3 cuadraditos', 'El PR no cambia', 'El cambio acompaña la respiración'],
    urgente: false,
    trazado: { frecuencia: 72, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.16, patron: 'arritmia-sinusal' },
    fuente: { texto: 'LITFL, Sinus Arrhythmia', url: 'https://litfl.com/sinus-arrhythmia-ecg-library/' },
  },
  {
    id: 'fibrilacion-auricular',
    nombre: 'Fibrilación auricular',
    grupo: 'Auriculares',
    resumen: 'Las aurículas se activan de forma caótica: no hay ondas P y los latidos son irregulares.',
    frecuencia: 'Variable (puede ser lenta, normal o rápida)',
    regularidad: 'Irregularmente irregular',
    ondaP: 'No hay; la línea de base ondula',
    qrs: 'Angosto, en general',
    claves: ['Distancia entre latidos siempre distinta', 'No se ven P claras', 'Es la arritmia sostenida más frecuente'],
    urgente: false,
    trazado: { frecuencia: 95, irregularidad: 0.3, ondaP: 'fibrilatoria', qrsAncho: false, pr: 0.16 },
  },
  {
    id: 'aleteo-auricular',
    nombre: 'Aleteo (flutter) auricular',
    grupo: 'Auriculares',
    resumen: 'Un circuito eléctrico dentro de la aurícula produce ondas regulares en "serrucho".',
    frecuencia: 'Ventricular frecuente alrededor de 150 por minuto, según cuántas ondas pasan',
    regularidad: 'Regular, en general',
    ondaP: 'Ondas F en serrucho, varias por cada QRS',
    qrs: 'Angosto, en general',
    claves: ['Línea de base en serrucho', 'Relación fija entre ondas F y QRS (por ejemplo 2:1 o 4:1; en el dibujo, 4:1)'],
    urgente: false,
    trazado: { frecuencia: 75, irregularidad: 0, ondaP: 'aleteo', qrsAncho: false, pr: 0.16 },
  },
  {
    id: 'tsv',
    nombre: 'Taquicardia supraventricular',
    grupo: 'Auriculares',
    resumen: 'Taquicardia rápida y regular que nace por encima de los ventrículos.',
    frecuencia: 'Muy rápida, a menudo más de 150 por minuto',
    regularidad: 'Regular',
    ondaP: 'No se ven o quedan escondidas',
    qrs: 'Angosto',
    claves: ['QRS angostos, muy juntos y parejos', 'Empieza y termina de golpe'],
    urgente: true,
    trazado: { frecuencia: 180, irregularidad: 0, ondaP: 'ausente', qrsAncho: false, pr: 0.12 },
  },
  {
    id: 'ritmo-union',
    nombre: 'Ritmo de escape de la unión',
    grupo: 'Auriculares',
    resumen: 'Cuando el nódulo sinusal falla o sus impulsos no llegan, el nódulo AV toma el mando con un ritmo lento.',
    frecuencia: 'Entre 40 y 60 por minuto',
    regularidad: 'Regular',
    ondaP: 'No hay P antes del QRS, o no tienen relación con él',
    qrs: 'Angosto, en general',
    claves: ['QRS angostos, lentos y parejos', 'Sin P delante de cada QRS'],
    urgente: false,
    trazado: { frecuencia: 50, irregularidad: 0, ondaP: 'ausente', qrsAncho: false, pr: 0.16 },
    fuente: { texto: 'LITFL, Junctional Escape Rhythm', url: 'https://litfl.com/junctional-escape-rhythm-ecg-library/' },
  },
  {
    id: 'extrasistoles-ventriculares',
    nombre: 'Extrasístoles ventriculares',
    grupo: 'Ventriculares',
    resumen: 'Latidos que se adelantan y nacen en el ventrículo, en medio de otro ritmo.',
    frecuencia: 'La del ritmo de base',
    regularidad: 'Irregular por los latidos adelantados',
    ondaP: 'El latido adelantado no tiene P',
    qrs: 'El latido adelantado es ancho y distinto',
    claves: ['Un QRS ancho que llega antes de tiempo', 'Suele seguir una pausa'],
    urgente: false,
    trazado: { frecuencia: 75, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.16, patron: 'extrasistoles' },
  },
  {
    id: 'taquicardia-ventricular',
    nombre: 'Taquicardia ventricular',
    grupo: 'Ventriculares',
    resumen: 'Taquicardia de QRS ancho que nace en los ventrículos. Puede ir con o sin pulso.',
    frecuencia: 'Más de 100 por minuto, a menudo bastante más',
    regularidad: 'Regular (monomorfa)',
    ondaP: 'No se ven o no tienen relación con el QRS',
    qrs: 'Ancho y todos iguales',
    claves: ['QRS anchos, rápidos y parejos', 'Controlar pulso y conciencia de inmediato'],
    urgente: true,
    trazado: { frecuencia: 170, irregularidad: 0, ondaP: 'ausente', qrsAncho: true, pr: 0.16 },
  },
  {
    id: 'fibrilacion-ventricular',
    nombre: 'Fibrilación ventricular',
    grupo: 'Paro',
    resumen: 'Actividad eléctrica caótica de los ventrículos: el corazón no bombea. Es un paro cardíaco.',
    frecuencia: 'No se puede contar',
    regularidad: 'Caótica',
    ondaP: 'No hay',
    qrs: 'No hay complejos reconocibles',
    claves: ['Ondas desordenadas de distinto tamaño', 'La persona no tiene pulso: activar el código de paro'],
    urgente: true,
    trazado: { frecuencia: 0, irregularidad: 0, ondaP: 'ausente', qrsAncho: true, pr: 0, patron: 'fv' },
    fuente: { texto: 'LITFL, Ventricular Fibrillation (VF)', url: 'https://litfl.com/ventricular-fibrillation-vf-ecg-library/' },
  },
  {
    id: 'asistolia',
    nombre: 'Asistolia',
    grupo: 'Paro',
    resumen: 'No hay actividad eléctrica: línea casi plana. Es un paro cardíaco.',
    frecuencia: 'Cero',
    regularidad: 'No corresponde',
    ondaP: 'No hay (a veces se ven P sueltas)',
    qrs: 'No hay',
    claves: ['Confirmar que no sea un electrodo suelto o la ganancia baja', 'Sin pulso: activar el código de paro'],
    urgente: true,
    trazado: { frecuencia: 0, irregularidad: 0, ondaP: 'ausente', qrsAncho: false, pr: 0, patron: 'asistolia' },
  },
  {
    id: 'bav-1',
    nombre: 'Bloqueo AV de primer grado',
    grupo: 'Bloqueos AV',
    resumen: 'El impulso tarda más de lo normal en pasar de aurículas a ventrículos, pero siempre pasa.',
    frecuencia: 'La del ritmo de base',
    regularidad: 'Regular',
    ondaP: 'Normal, antes de cada QRS',
    qrs: 'Angosto, en general',
    claves: ['PR largo (más de 5 cuadraditos) y siempre igual', 'Ninguna P queda sin QRS'],
    urgente: false,
    trazado: { frecuencia: 70, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.28 },
  },
  {
    id: 'bav-2-mobitz-1',
    nombre: 'Bloqueo AV de segundo grado tipo I (Wenckebach)',
    grupo: 'Bloqueos AV',
    resumen: 'El PR se alarga latido a latido hasta que una P no conduce; después vuelve a empezar.',
    frecuencia: 'Algo menor que la de las P',
    regularidad: 'Irregular, en grupos que se repiten',
    ondaP: 'Normales; cada tanto una sin QRS',
    qrs: 'Angosto, en general',
    claves: ['PR cada vez más largo', 'Una P sola sin QRS cierra el grupo'],
    urgente: false,
    trazado: { frecuencia: 75, irregularidad: 0, ondaP: 'normal', qrsAncho: false, pr: 0.16, patron: 'mobitz1' },
    fuente: { texto: 'LITFL, AV Block: 2nd degree, Mobitz I', url: 'https://litfl.com/av-block-2nd-degree-mobitz-i-wenckebach-phenomenon/' },
  },
  {
    id: 'bav-2-mobitz-2',
    nombre: 'Bloqueo AV de segundo grado tipo II',
    grupo: 'Bloqueos AV',
    resumen: 'El PR es siempre igual, pero de golpe una P no conduce. Puede avanzar a bloqueo completo.',
    frecuencia: 'Menor que la de las P',
    regularidad: 'Irregular cuando falta un QRS',
    ondaP: 'Normales; algunas sin QRS',
    qrs: 'A menudo ancho',
    claves: ['PR constante en los latidos que conducen', 'P sin QRS sin aviso previo'],
    urgente: true,
    trazado: { frecuencia: 75, irregularidad: 0, ondaP: 'normal', qrsAncho: true, pr: 0.16, patron: 'mobitz2' },
  },
  {
    id: 'bav-3',
    nombre: 'Bloqueo AV de tercer grado (completo)',
    grupo: 'Bloqueos AV',
    resumen: 'Ningún impulso pasa: aurículas y ventrículos laten cada uno por su lado.',
    frecuencia: 'Ventricular muy baja',
    regularidad: 'P regulares y QRS regulares, pero sin relación entre sí',
    ondaP: 'Normales, a su propio ritmo',
    qrs: 'Ancho o angosto según dónde nace el escape',
    claves: ['Las P "caminan" sobre los QRS', 'No hay PR fijo', 'Frecuencia ventricular muy lenta'],
    urgente: true,
    trazado: { frecuencia: 38, irregularidad: 0, ondaP: 'normal', qrsAncho: true, pr: 0, patron: 'bav3' },
  },
];

/** Generador pseudoaleatorio con semilla: el mismo ritmo dibuja siempre el mismo trazado. */
function aleatorio(semilla: string): () => number {
  let s = 0;
  for (const c of semilla) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const gauss = (t: number, centro: number, ancho: number, alto: number) => alto * Math.exp(-((t - centro) ** 2) / (2 * ancho * ancho));

/** Un latido dibujado alrededor de t0 (inicio del QRS). */
function latido(t: number, t0: number, ancho: boolean, conP: boolean, pr: number): number {
  let y = 0;
  if (conP) y += gauss(t, t0 - pr, 0.035, 0.15);
  const w = ancho ? 0.035 : 0.012;
  y += gauss(t, t0, w, -0.12) + gauss(t, t0 + w * 1.6, w, ancho ? 0.85 : 1) + gauss(t, t0 + w * 3.2, w, -0.25);
  y += gauss(t, t0 + (ancho ? 0.34 : 0.3), 0.06, ancho ? -0.3 : 0.3);
  return y;
}

/**
 * Valores del trazado (en mV aproximados) cada `paso` segundos, durante `segundos`.
 * Es una ilustración esquemática, no un registro real.
 */
export function generarTrazado(p: ParametrosTrazado, semilla: string, segundos = 6, paso = 0.005): number[] {
  const rnd = aleatorio(semilla);
  const n = Math.round(segundos / paso);
  const y = new Array<number>(n).fill(0);
  const t = (i: number) => i * paso;
  const sumar = (f: (tt: number) => number) => {
    for (let i = 0; i < n; i++) y[i] += f(t(i));
  };

  if (p.patron === 'fv') {
    const fases = Array.from({ length: 5 }, () => [3 + rnd() * 4, rnd() * 6, 0.15 + rnd() * 0.25]);
    sumar((tt) => fases.reduce((acc, [f, fase, a]) => acc + a * Math.sin(2 * Math.PI * f * tt + fase), 0) * (0.7 + 0.3 * Math.sin(tt * 1.3)));
    return y;
  }
  if (p.patron === 'asistolia') {
    sumar((tt) => 0.02 * Math.sin(tt * 1.7) + 0.01 * Math.sin(tt * 5.3));
    return y;
  }

  // Línea de base auricular.
  if (p.ondaP === 'fibrilatoria') sumar((tt) => 0.04 * Math.sin(2 * Math.PI * 6.3 * tt) + 0.03 * Math.sin(2 * Math.PI * 8.7 * tt + 1));
  if (p.ondaP === 'aleteo') sumar((tt) => 0.15 * (((tt * 5) % 1) - 0.5) * -1);

  const conP = p.ondaP === 'normal';

  if (p.patron === 'bav3') {
    for (let tp = 0.2; tp < segundos; tp += 60 / 80) sumar((tt) => gauss(tt, tp, 0.035, 0.15));
    for (let tq = 0.5; tq < segundos; tq += 60 / p.frecuencia) sumar((tt) => latido(tt, tq, p.qrsAncho, false, 0));
    return y;
  }

  const rr = 60 / p.frecuencia;
  let tq = 0.4;
  let k = 0;
  while (tq < segundos + 0.5) {
    if (p.patron === 'mobitz1') {
      const ciclo = k % 4; // tres conducen con PR creciente, la cuarta P no conduce
      const prs = [0.16, 0.24, 0.32];
      const tP = tq;
      if (ciclo < 3) {
        const pr = prs[ciclo];
        sumar((tt) => latido(tt, tP + pr, p.qrsAncho, true, pr));
      } else {
        sumar((tt) => gauss(tt, tP, 0.035, 0.15));
      }
      tq += rr;
    } else if (p.patron === 'mobitz2') {
      const tP = tq;
      if (k % 3 === 2) sumar((tt) => gauss(tt, tP, 0.035, 0.15));
      else sumar((tt) => latido(tt, tP + p.pr, p.qrsAncho, true, p.pr));
      tq += rr;
    } else if (p.patron === 'arritmia-sinusal') {
      const t0 = tq;
      sumar((tt) => latido(tt, t0, p.qrsAncho, true, p.pr));
      // Variación cíclica con la respiración (un ciclo cada 4 segundos).
      tq += rr * (1 + 0.28 * Math.sin((2 * Math.PI * tq) / 4));
    } else if (p.patron === 'extrasistoles' && k % 4 === 3) {
      const tE = tq - rr * 0.4;
      sumar((tt) => latido(tt, tE, true, false, 0));
      tq += rr; // pausa compensadora: el siguiente latido normal llega a tiempo
    } else {
      const t0 = tq;
      sumar((tt) => latido(tt, t0, p.qrsAncho, conP, p.pr));
      tq += rr * (1 + (rnd() - 0.5) * 2 * p.irregularidad);
    }
    k++;
  }
  return y;
}

/** Momento (en segundos) del primer latido en el que se rotulan P, QRS y T. Solo para ritmos con P normal y sin patrón especial. */
export function marcasPrimerLatido(p: ParametrosTrazado): { p: number; qrs: number; t: number } | null {
  if (p.patron || p.ondaP !== 'normal') return null;
  const t0 = 0.4;
  const w = p.qrsAncho ? 0.035 : 0.012;
  return { p: t0 - p.pr, qrs: t0 + w * 1.6, t: t0 + (p.qrsAncho ? 0.34 : 0.3) };
}
