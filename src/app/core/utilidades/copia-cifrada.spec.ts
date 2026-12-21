import { describe, it, expect } from 'vitest';
import { ContrasenaIncorrectaError, ContenidoCopia, cifrarCopia, descifrarCopia, leerArchivoCopia, problemasDeContrasena } from './copia-cifrada';

const contenido: ContenidoCopia = {
  creada: '2026-12-21T08:00:00.000Z',
  registros: [{ coleccion: 'pacientes', id: 'p1', datos: '{"identificador":"secreto-del-paciente"}', creado: 'x', actualizado: 'x' }],
  ajustes: { 'ambo.letra': 'grande' },
};

describe('Copia cifrada (AMBO-286 y 287)', () => {
  it('cifra y descifra con la contraseña', async () => {
    const texto = await cifrarCopia(contenido, 'clave-segura', 1000);
    // Con guiones: no pueden aparecer por casualidad dentro del base64.
    expect(texto).not.toContain('secreto-del-paciente');
    expect(texto).not.toContain('"pacientes"');
    const a = leerArchivoCopia(texto);
    expect(a.formato).toBe('ambo-copia');
    expect(a.kdf).toEqual(expect.objectContaining({ algoritmo: 'PBKDF2-SHA256', iteraciones: 1000 }));
    expect(await descifrarCopia(texto, 'clave-segura')).toEqual(contenido);
  });

  it('pide la contraseña correcta', async () => {
    const texto = await cifrarCopia(contenido, 'clave-segura', 1000);
    await expect(descifrarCopia(texto, 'otra-clave')).rejects.toBeInstanceOf(ContrasenaIncorrectaError);
  });

  it('cada copia usa sal y vector distintos', async () => {
    const a = leerArchivoCopia(await cifrarCopia(contenido, 'clave-segura', 1000));
    const b = leerArchivoCopia(await cifrarCopia(contenido, 'clave-segura', 1000));
    expect(a.kdf.sal).not.toBe(b.kdf.sal);
    expect(a.iv).not.toBe(b.iv);
  });

  it('rechaza archivos que no son copias', () => {
    expect(() => leerArchivoCopia('hola')).toThrow('no es una copia');
    expect(() => leerArchivoCopia('{"formato":"otro"}')).toThrow('no es una copia');
    expect(() => leerArchivoCopia(JSON.stringify({ formato: 'ambo-copia', version: 99, kdf: {}, iv: 'a', datos: 'b' }))).toThrow('más nueva');
  });

  it('valida la contraseña nueva', () => {
    expect(problemasDeContrasena('corta', 'corta')[0]).toContain('8');
    expect(problemasDeContrasena('clave-segura', 'clave-segur')).toEqual(['Las contraseñas no coinciden.']);
    expect(problemasDeContrasena('clave-segura', 'clave-segura')).toEqual([]);
  });
});
