/**
 * ECG: casos prácticos ficticios (AMBO-293). Situaciones inventadas, sin datos de pacientes reales,
 * sin dosis ni energías. Cada caso usa un ritmo de RITMOS_ECG y se explica con los pasos de la guía.
 */
export interface CasoEcg {
  id: string;
  /** Situación inventada, breve. */
  situacion: string;
  /** Id del ritmo correcto en RITMOS_ECG. */
  ritmo: string;
  /** Ids de RITMOS_ECG que se ofrecen como opciones (incluye el correcto). */
  opciones: string[];
  /** Por qué es ese ritmo y no los otros. */
  porQue: string;
  /** Qué haría enfermería primero, sin tratamientos ni dosis. */
  primerPaso: string;
}

export const CASOS_ECG: CasoEcg[] = [
  {
    id: 'caso-fiebre',
    situacion: 'Una persona adulta internada tiene fiebre. Está despierta y conversa. El monitor muestra este ritmo.',
    ritmo: 'taquicardia-sinusal',
    opciones: ['taquicardia-sinusal', 'tsv', 'aleteo-auricular', 'fibrilacion-auricular'],
    porQue: 'Es rápido y regular, y cada QRS tiene su P delante. La TSV no muestra P y el aleteo tiene serrucho.',
    primerPaso: 'Controlar signos vitales y avisar la fiebre; buscar la causa de la taquicardia.',
  },
  {
    id: 'caso-palpitaciones',
    situacion: 'Una persona mayor cuenta que siente el corazón "desordenado". Al tomarle el pulso, es irregular.',
    ritmo: 'fibrilacion-auricular',
    opciones: ['fibrilacion-auricular', 'aleteo-auricular', 'extrasistoles-ventriculares', 'sinusal'],
    porQue: 'La distancia entre QRS cambia todo el tiempo sin patrón y no hay ondas P: irregularmente irregular.',
    primerPaso: 'Controlar signos vitales, preguntar desde cuándo lo siente y avisar al médico.',
  },
  {
    id: 'caso-control',
    situacion: 'En un control de rutina, una persona sin síntomas tiene este trazado.',
    ritmo: 'bav-1',
    opciones: ['bav-1', 'bav-2-mobitz-1', 'sinusal', 'bradicardia-sinusal'],
    porQue: 'Cada P conduce, pero el PR es largo (más de un cuadrado grande) y siempre igual.',
    primerPaso: 'Registrar el hallazgo y comunicarlo; suele controlarse sin urgencia.',
  },
  {
    id: 'caso-pr-creciente',
    situacion: 'Una persona en el posoperatorio está tranquila. El monitor marca latidos que "faltan" cada tanto.',
    ritmo: 'bav-2-mobitz-1',
    opciones: ['bav-2-mobitz-1', 'bav-2-mobitz-2', 'bav-3', 'bav-1'],
    porQue: 'El PR se alarga latido a latido hasta que una P se queda sin QRS, y el ciclo vuelve a empezar.',
    primerPaso: 'Controlar cómo está la persona y avisar al médico.',
  },
  {
    id: 'caso-mareo-lento',
    situacion: 'Una persona refiere mareos y está pálida. El pulso es muy lento.',
    ritmo: 'bav-3',
    opciones: ['bav-3', 'bradicardia-sinusal', 'bav-2-mobitz-2', 'bav-1'],
    porQue: 'Las P van a su ritmo y los QRS al suyo, sin relación entre sí; la frecuencia ventricular es muy baja.',
    primerPaso: 'Avisar de inmediato, quedarse con la persona y controlar signos vitales.',
  },
  {
    id: 'caso-qrs-ancho',
    situacion: 'Suena la alarma del monitor. La persona dice que se siente muy mareada.',
    ritmo: 'taquicardia-ventricular',
    opciones: ['taquicardia-ventricular', 'tsv', 'fibrilacion-ventricular', 'taquicardia-sinusal'],
    porQue: 'Es rápido, regular y con QRS anchos todos iguales, sin P. La TSV tiene QRS angostos; la FV no tiene complejos.',
    primerPaso: 'Controlar pulso y conciencia ya mismo y pedir ayuda según el protocolo.',
  },
  {
    id: 'caso-no-responde',
    situacion: 'Una persona deja de responder de golpe. El monitor muestra esto.',
    ritmo: 'fibrilacion-ventricular',
    opciones: ['fibrilacion-ventricular', 'asistolia', 'taquicardia-ventricular', 'fibrilacion-auricular'],
    porQue: 'Ondas caóticas de distinto tamaño, sin QRS reconocibles: es un ritmo de paro.',
    primerPaso: 'Confirmar que no responde y no tiene pulso, activar el código de paro y empezar RCP.',
  },
  {
    id: 'caso-linea-plana',
    situacion: 'La pantalla muestra una línea casi plana. La persona no responde.',
    ritmo: 'asistolia',
    opciones: ['asistolia', 'fibrilacion-ventricular', 'bradicardia-sinusal', 'bav-3'],
    porQue: 'No hay complejos: solo una línea casi plana.',
    primerPaso: 'Si la persona no responde ni tiene pulso, activar el código de paro; revisar electrodos sin demorar la RCP.',
  },
  {
    id: 'caso-latido-adelantado',
    situacion: 'Una persona refiere que a veces siente "un salto" en el pecho. Está estable.',
    ritmo: 'extrasistoles-ventriculares',
    opciones: ['extrasistoles-ventriculares', 'bav-2-mobitz-2', 'fibrilacion-auricular', 'sinusal'],
    porQue: 'Sobre un ritmo sinusal aparece un QRS ancho que llega antes de tiempo, sin P, seguido de una pausa.',
    primerPaso: 'Registrar cuántas aparecen y comunicarlo; controlar si se vuelven frecuentes.',
  },
  {
    id: 'caso-serrucho',
    situacion: 'Una persona adulta tiene un ritmo regular y la línea de base se ve rara.',
    ritmo: 'aleteo-auricular',
    opciones: ['aleteo-auricular', 'fibrilacion-auricular', 'tsv', 'sinusal'],
    porQue: 'Entre los QRS hay ondas regulares en serrucho, varias por cada QRS; el ritmo es regular.',
    primerPaso: 'Controlar signos vitales y avisar al médico.',
  },
];
