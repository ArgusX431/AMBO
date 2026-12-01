/** Pasa una fecha "AAAA-MM-DD" a "DD/MM/AAAA". Si no tiene ese formato, la devuelve igual. */
export function formatearFecha(iso: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : iso;
}
