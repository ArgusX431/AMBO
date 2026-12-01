/**
 * Contraste entre dos colores según WCAG 2.1 (de 1:1 a 21:1).
 * Para texto normal, el mínimo AA es 4.5:1.
 */
export function contraste(colorA: string, colorB: string): number {
  const [claro, oscuro] = [luminancia(colorA), luminancia(colorB)].sort((a, b) => b - a);
  return (claro + 0.05) / (oscuro + 0.05);
}

function luminancia(hex: string): number {
  const limpio = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(limpio)) throw new Error(`Color inválido: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const canal = parseInt(limpio.slice(i, i + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Copia de las variables --ambo-texto-* de global.scss, para poder testearlas. */
export const COLORES_TEXTO = {
  claro: { fondo: '#ffffff', precaucion: '#8a5a00', exito: '#1b7a3a' },
  noche: { fondo: '#121212', precaucion: '#ffce31', exito: '#2dd55b' },
} as const;
