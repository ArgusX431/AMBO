import { DominioOmaha, PaqueteOmaha } from '../modelos/omaha';
import { SistemaLenguaje } from '../modelos/lenguaje-enfermero.model';
import { normalizar } from './filtrar-fichas';

/** Un resultado del buscador de lenguaje enfermero. */
export interface ResultadoLenguaje {
  id: string;
  sistema: SistemaLenguaje;
  clase: 'Problema' | 'Objetivo de intervención';
  nombre: string;
  original: string;
  /** Dominio del problema; vacío para los objetivos. */
  dominio?: DominioOmaha;
  dominioNombre?: string;
}

/** Pasa el paquete Omaha a una lista plana de resultados. */
export function resultadosOmaha(p: PaqueteOmaha): ResultadoLenguaje[] {
  const nombreDominio = new Map(p.dominios.map((d) => [d.id, d.nombre]));
  return [
    ...p.problemas.map<ResultadoLenguaje>((x) => ({
      id: x.id,
      sistema: 'Omaha',
      clase: 'Problema',
      nombre: x.nombre,
      original: x.original,
      dominio: x.dominio,
      dominioNombre: nombreDominio.get(x.dominio),
    })),
    ...p.objetivos.map<ResultadoLenguaje>((x) => ({
      id: x.id,
      sistema: 'Omaha',
      clase: 'Objetivo de intervención',
      nombre: x.nombre,
      original: x.original,
    })),
  ];
}

/**
 * Filtra por texto (en español o en el nombre original, sin tildes ni mayúsculas)
 * y, si se elige, por dominio (deja solo los problemas de ese dominio).
 */
export function buscarLenguaje(todos: ResultadoLenguaje[], texto: string, dominio: DominioOmaha | null): ResultadoLenguaje[] {
  const t = normalizar(texto);
  return todos.filter((r) => {
    if (dominio && r.dominio !== dominio) return false;
    if (!t) return true;
    return normalizar(r.nombre).includes(t) || normalizar(r.original).includes(t);
  });
}
