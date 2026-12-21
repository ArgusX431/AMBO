/**
 * Generador mínimo de PDF de texto, sin dependencias (AMBO-280). Arma el archivo en el teléfono:
 * hoja A4, fuentes estándar Helvetica y Helvetica-Bold con codificación WinAnsi (letras con tilde y ñ).
 */

export interface BloquePdf {
  texto: string;
  estilo?: 'titulo' | 'subtitulo' | 'normal' | 'nota';
}

const ANCHO = 595.28;
const ALTO = 841.89;
const MARGEN = 50;
const ESTILOS = {
  titulo: { tamano: 16, negrita: true, antes: 6, despues: 8 },
  subtitulo: { tamano: 12.5, negrita: true, antes: 10, despues: 4 },
  normal: { tamano: 11, negrita: false, antes: 0, despues: 3 },
  nota: { tamano: 9, negrita: false, antes: 6, despues: 3 },
} as const;

/** Caracteres de WinAnsi fuera de Latin-1 que usamos. El resto se reemplaza por "?". */
const WIN_ANSI: Record<string, number> = { '€': 0x80, '…': 0x85, '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95 };
const REEMPLAZOS: Record<string, string> = { '→': '->', '−': '-', '≥': '>=', '≤': '<=' };

/** Pasa el texto a bytes WinAnsi (un byte por carácter). */
export function aWinAnsi(texto: string): number[] {
  const bytes: number[] = [];
  for (const c of texto) {
    const r = REEMPLAZOS[c];
    if (r) {
      for (const x of r) bytes.push(x.charCodeAt(0));
      continue;
    }
    const code = c.charCodeAt(0);
    if (WIN_ANSI[c] !== undefined) bytes.push(WIN_ANSI[c]);
    else if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) bytes.push(code);
    else bytes.push(0x3f);
  }
  return bytes;
}

/** Escapa una cadena de PDF entre paréntesis. */
function cadena(texto: string): string {
  return aWinAnsi(texto)
    .map((b) => {
      const c = String.fromCharCode(b);
      return c === '(' || c === ')' || c === '\\' ? '\\' + c : c;
    })
    .join('');
}

/** Corta el texto en líneas que entran en el ancho, estimando el ancho medio de Helvetica. */
export function cortarLineas(texto: string, tamano: number, ancho = ANCHO - 2 * MARGEN): string[] {
  const porLinea = Math.max(10, Math.floor(ancho / (tamano * 0.5)));
  const lineas: string[] = [];
  for (const parrafo of texto.split('\n')) {
    let actual = '';
    for (const palabra of parrafo.split(/\s+/).filter(Boolean)) {
      if (!actual) actual = palabra;
      else if ((actual + ' ' + palabra).length <= porLinea) actual += ' ' + palabra;
      else {
        lineas.push(actual);
        actual = palabra;
      }
      while (actual.length > porLinea) {
        lineas.push(actual.slice(0, porLinea));
        actual = actual.slice(porLinea);
      }
    }
    lineas.push(actual);
  }
  return lineas;
}

/** Arma el PDF con los bloques en orden y devuelve sus bytes. */
export function generarPdf(bloques: BloquePdf[], tituloDocumento = 'Ambo'): Uint8Array {
  // 1) Repartir las líneas en páginas.
  const paginas: string[][] = [[]];
  let y = ALTO - MARGEN;
  for (const b of bloques) {
    const e = ESTILOS[b.estilo ?? 'normal'];
    y -= e.antes;
    for (const linea of cortarLineas(b.texto, e.tamano)) {
      const alto = e.tamano * 1.3;
      if (y - alto < MARGEN) {
        paginas.push([]);
        y = ALTO - MARGEN;
      }
      y -= alto;
      paginas[paginas.length - 1].push(`BT /${e.negrita ? 'F2' : 'F1'} ${e.tamano} Tf ${MARGEN} ${y.toFixed(2)} Td (${cadena(linea)}) Tj ET`);
    }
    y -= e.despues;
  }

  // 2) Objetos: 1 catálogo, 2 páginas, 3 y 4 fuentes, 5 info, después contenido y página de a pares.
  const objetos: string[] = [];
  const idsPaginas: number[] = [];
  objetos[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objetos[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objetos[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objetos[5] = `<< /Title (${cadena(tituloDocumento)}) /Producer (Ambo) >>`;
  paginas.forEach((lineas, i) => {
    const contenido = lineas.join('\n');
    const idContenido = 6 + i * 2;
    const idPagina = idContenido + 1;
    objetos[idContenido] = `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`;
    objetos[idPagina] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${idContenido} 0 R >>`;
    idsPaginas.push(idPagina);
  });
  objetos[2] = `<< /Type /Pages /Kids [${idsPaginas.map((id) => `${id} 0 R`).join(' ')}] /Count ${idsPaginas.length} >>`;

  // 3) Escribir con la tabla de referencias (cada carácter ya es un byte).
  let salida = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const posiciones: number[] = [];
  for (let id = 1; id < objetos.length; id++) {
    posiciones[id] = salida.length;
    salida += `${id} 0 obj\n${objetos[id]}\nendobj\n`;
  }
  const inicioXref = salida.length;
  salida += `xref\n0 ${objetos.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objetos.length; id++) salida += `${String(posiciones[id]).padStart(10, '0')} 00000 n \n`;
  salida += `trailer\n<< /Size ${objetos.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`;

  const bytes = new Uint8Array(salida.length);
  for (let i = 0; i < salida.length; i++) bytes[i] = salida.charCodeAt(i) & 0xff;
  return bytes;
}

/** Texto plano del PDF (para tests): junta lo que va entre paréntesis en cada Tj. */
export function textoDePdf(bytes: Uint8Array): string {
  const s = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  const partes: string[] = [];
  for (const m of s.matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)) partes.push(m[1].replace(/\\(.)/g, '$1'));
  return partes.join('\n');
}
