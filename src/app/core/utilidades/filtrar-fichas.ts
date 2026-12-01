import { Ficha } from '../modelos/ficha.model';

/** Pasa a minúsculas, saca tildes y espacios de los costados: "Solución " → "solucion". */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** ¿El título o algún sinónimo de la ficha contiene el texto buscado? */
export function coincide(ficha: Ficha, texto: string): boolean {
  const buscado = normalizar(texto);
  return [ficha.titulo, ...ficha.sinonimos].some((t) => normalizar(t).includes(buscado));
}

/** Devuelve las fichas cuyo título o algún sinónimo contiene el texto buscado. */
export function filtrarFichas(fichas: Ficha[], texto: string): Ficha[] {
  if (!normalizar(texto)) {
    return fichas; // buscador vacío: se muestran todas
  }
  return fichas.filter((ficha) => coincide(ficha, texto));
}