import { ModuloId } from './ficha.model';

/** Datos de cada bloque: se usan en el menú y en la búsqueda global. */
export interface Modulo {
  id: ModuloId;
  titulo: string;
  icono: string;
}

/** Los 14 bloques, en el orden del documento. */
export const MODULOS: readonly Modulo[] = [
  { id: 'calculos', titulo: 'Herramientas de cálculo', icono: 'calculator-outline' },
  { id: 'medicacion', titulo: 'Medicación y terapia EV', icono: 'medkit-outline' },
  { id: 'valoracion', titulo: 'Valoración y escalas', icono: 'clipboard-outline' },
  { id: 'procedimientos', titulo: 'Procedimientos y bandejas', icono: 'bandage-outline' },
  { id: 'laboratorio', titulo: 'Laboratorio y muestras', icono: 'flask-outline' },
  { id: 'patologias', titulo: 'Patologías', icono: 'body-outline' },
  { id: 'cuidados', titulo: 'Cuidados generales', icono: 'heart-outline' },
  { id: 'emergencias', titulo: 'Emergencias y áreas especiales', icono: 'pulse-outline' },
  { id: 'bioseguridad', titulo: 'Bioseguridad y prevención', icono: 'shield-checkmark-outline' },
  { id: 'mi-guardia', titulo: 'Mi guardia', icono: 'time-outline' },
  { id: 'pae', titulo: 'PAE', icono: 'document-text-outline' },
  { id: 'estudio', titulo: 'Estudio y prácticas', icono: 'school-outline' },
  { id: 'legislacion', titulo: 'Legislación', icono: 'library-outline' },
  { id: 'cuenta', titulo: 'Cuenta y privacidad', icono: 'lock-closed-outline' },
];

export function buscarModulo(id: ModuloId): Modulo | undefined {
  return MODULOS.find((m) => m.id === id);
}
