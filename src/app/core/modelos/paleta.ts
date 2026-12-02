/** Un color con nombre, para mostrar también en texto. */
export interface ColorNombrado {
  nombre: string;
  hex: string;
}

/** Colores para elegir al personalizar una tabla (tapas de tubos de laboratorio, etc.). */
export const PALETA: readonly ColorNombrado[] = [
  { nombre: 'rojo', hex: '#D32F2F' },
  { nombre: 'naranja', hex: '#F57C00' },
  { nombre: 'amarillo', hex: '#F9A825' },
  { nombre: 'dorado', hex: '#C9A227' },
  { nombre: 'verde', hex: '#2E7D32' },
  { nombre: 'verde claro', hex: '#81C784' },
  { nombre: 'celeste', hex: '#4FC3F7' },
  { nombre: 'azul', hex: '#1565C0' },
  { nombre: 'lila', hex: '#9575CD' },
  { nombre: 'rosa', hex: '#F06292' },
  { nombre: 'gris', hex: '#9E9E9E' },
  { nombre: 'negro', hex: '#212121' },
  { nombre: 'blanco', hex: '#FAFAFA' },
  { nombre: 'marrón', hex: '#795548' },
];
