/** Un documento legal (política de privacidad, términos de uso) tal como está en assets/legal/legal.json. */
export interface DocumentoLegal {
  id: string;
  titulo: string;
  version: number;
  /** AAAA-MM-DD */
  fecha: string;
  resumen: string;
  secciones: { titulo: string; parrafos: string[] }[];
}

export interface PaqueteLegal {
  documentos: DocumentoLegal[];
}
