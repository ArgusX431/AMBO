/** Valor de texto de un evento ionInput/ionChange de Ionic (o de un input común). */
export function valorDe(evento: Event): string {
  const detalle = (evento as CustomEvent<{ value?: unknown }>).detail;
  const valor = detalle?.value ?? (evento.target as HTMLInputElement | null)?.value;
  return valor === null || valor === undefined ? '' : String(valor);
}
