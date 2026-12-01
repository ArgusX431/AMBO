import { Ficha } from '../modelos/ficha.model';

export interface GrupoFichas {
  /** null si las fichas no tienen categoría. */
  categoria: string | null;
  fichas: Ficha[];
}

/**
 * Agrupa las fichas por categoría respetando el orden en que aparecen en el JSON.
 * Las fichas sin categoría quedan en un grupo con categoria = null.
 */
export function agruparPorCategoria(fichas: Ficha[]): GrupoFichas[] {
  const grupos: GrupoFichas[] = [];
  for (const ficha of fichas) {
    const categoria = ficha.categoria?.trim() || null;
    let grupo = grupos.find((g) => g.categoria === categoria);
    if (!grupo) {
      grupo = { categoria, fichas: [] };
      grupos.push(grupo);
    }
    grupo.fichas.push(ficha);
  }
  return grupos;
}
