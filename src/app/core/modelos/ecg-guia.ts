/**
 * Guía de lectura de un trazado de ritmo, paso a paso (AMBO-292). Palabras propias,
 * basada en el enfoque de 7 pasos de LITFL y en el de 6 etapas del curso ALS del Resuscitation Council UK.
 * Educativa: no interpreta ECG de pacientes y no indica tratamientos.
 */
export interface PasoGuiaEcg {
  id: string;
  titulo: string;
  pregunta: string;
  queMirar: string[];
  /** Ritmo de RITMOS_ECG que sirve de ejemplo. */
  ejemplo: string;
  /** Qué se ve en el ejemplo para este paso. */
  enElEjemplo: string;
}

export const FUENTE_GUIA_ECG = {
  texto: 'LITFL, ECG Rhythm Evaluation (enfoque de 7 pasos) y ECG Exam Template; Resuscitation Council UK, curso ALS (lectura de tiras de ritmo en 6 etapas).',
  enlaces: [
    { texto: 'ECG Rhythm Evaluation (LITFL)', url: 'https://litfl.com/ecg-rhythm-evaluation/' },
    { texto: 'ECG Exam Template (LITFL)', url: 'https://litfl.com/ecg-exam-template/' },
  ],
  revisado: '2026-12-18',
};

export const PASOS_GUIA_ECG: PasoGuiaEcg[] = [
  {
    id: 'actividad',
    titulo: 'Actividad eléctrica y calibración',
    pregunta: '¿Hay actividad eléctrica? ¿El trazado está bien registrado?',
    queMirar: [
      'Si la línea es plana, revisar electrodos, cables y ganancia antes de concluir nada, y mirar a la persona.',
      'El pulso de calibración debería medir 10 mm de alto (1 mV) y el papel correr a 25 mm/s.',
      'En una tira de ritmo se suele usar la derivación II.',
    ],
    ejemplo: 'asistolia',
    enElEjemplo: 'Después del pulso de calibración no hay complejos: línea casi plana.',
  },
  {
    id: 'frecuencia',
    titulo: 'Frecuencia',
    pregunta: '¿Es normal, lenta o rápida?',
    queMirar: [
      'Lo normal en adultos es entre 60 y 100 por minuto.',
      'Si es regular: dividir 300 por la cantidad de cuadrados grandes entre dos QRS.',
      'Si es irregular: contar los QRS en 6 segundos (30 cuadrados grandes) y multiplicar por 10.',
    ],
    ejemplo: 'taquicardia-sinusal',
    enElEjemplo: 'Hay 2 a 3 cuadrados grandes entre QRS: más de 100 por minuto.',
  },
  {
    id: 'regularidad',
    titulo: 'Regularidad de los QRS',
    pregunta: '¿La distancia entre QRS es siempre la misma?',
    queMirar: [
      'Regular: todas las distancias iguales.',
      'Regularmente irregular: cambian, pero siguiendo un patrón que se repite.',
      'Irregularmente irregular: cambian sin ningún patrón.',
    ],
    ejemplo: 'fibrilacion-auricular',
    enElEjemplo: 'Cada distancia entre QRS es distinta, sin patrón: irregularmente irregular.',
  },
  {
    id: 'qrs',
    titulo: 'Ancho del QRS',
    pregunta: '¿El QRS es angosto o ancho?',
    queMirar: [
      'Angosto (menos de 3 cuadraditos): el latido nace por encima de los ventrículos.',
      'Ancho: nace en los ventrículos, o es supraventricular con una conducción anormal.',
    ],
    ejemplo: 'taquicardia-ventricular',
    enElEjemplo: 'QRS anchos, rápidos y todos iguales.',
  },
  {
    id: 'ondas-p',
    titulo: 'Ondas P',
    pregunta: '¿Hay ondas P? ¿Cómo son?',
    queMirar: [
      'Si no hay P: pensar en fibrilación auricular o en un ritmo que nace más abajo.',
      'Si hay: ver si son todas iguales y si hay otras ondas en la línea de base (por ejemplo el serrucho del aleteo).',
    ],
    ejemplo: 'aleteo-auricular',
    enElEjemplo: 'En lugar de P hay ondas en serrucho, varias por cada QRS.',
  },
  {
    id: 'relacion',
    titulo: 'Relación entre P y QRS',
    pregunta: '¿Cada P va seguida de un QRS? ¿El PR es siempre igual?',
    queMirar: [
      'Una P por cada QRS y PR constante: conducción normal.',
      'PR largo pero constante: bloqueo de primer grado.',
      'P que se quedan sin QRS: bloqueo de segundo grado (ver si el PR se alarga antes o no).',
      'P y QRS sin ninguna relación: bloqueo completo.',
    ],
    ejemplo: 'bav-2-mobitz-1',
    enElEjemplo: 'El PR se alarga latido a latido hasta que una P queda sin QRS.',
  },
  {
    id: 'inicio',
    titulo: 'Cómo empieza y cómo termina',
    pregunta: '¿Apareció de golpe o de a poco?',
    queMirar: [
      'De golpe: sugiere un circuito de reentrada (por ejemplo una taquicardia supraventricular).',
      'De a poco: sugiere un foco que se acelera (por ejemplo la taquicardia sinusal).',
    ],
    ejemplo: 'tsv',
    enElEjemplo: 'La taquicardia arranca de golpe, sin calentamiento previo.',
  },
  {
    id: 'persona',
    titulo: 'Y siempre: la persona',
    pregunta: '¿Cómo está quien tiene este ritmo?',
    queMirar: [
      'El monitor no reemplaza controlar pulso, conciencia y signos vitales.',
      'Ante un ritmo de paro o una persona inestable, activar el código o avisar según el protocolo del servicio.',
    ],
    ejemplo: 'fibrilacion-ventricular',
    enElEjemplo: 'Actividad caótica sin complejos: la persona no tiene pulso.',
  },
];
