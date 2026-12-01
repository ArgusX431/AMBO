import { Ficha } from '../modelos/ficha.model';

/**
 * Arma el enlace al formulario de reporte con los datos de la ficha ya cargados,
 * así quien revisa sabe exactamente qué ficha y qué versión hay que corregir.
 */
export function armarEnlaceReporte(
  base: string,
  paquete: string,
  ficha: Pick<Ficha, 'id' | 'titulo' | 'version'>,
): string {
  const url = new URL(base);
  url.searchParams.set('title', `Error en la ficha "${ficha.titulo}" (${ficha.id})`);
  url.searchParams.set(
    'body',
    [
      `**Ficha:** ${ficha.titulo}`,
      `**Id:** ${ficha.id}`,
      `**Paquete:** ${paquete}`,
      `**Versión:** ${ficha.version}`,
      '',
      '**¿Qué está mal?**',
      '',
      '',
      '**¿Qué debería decir? (con la fuente, si la tenés)**',
      '',
      '',
      '> No incluyas datos de pacientes.',
    ].join('\n'),
  );
  return url.toString();
}
