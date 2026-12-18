import { describe, expect, it } from 'vitest';
import omaha from '../../../assets/lenguaje/omaha.json';
import { PaqueteOmaha } from '../modelos/omaha';
import { buscarLenguaje, resultadosOmaha } from './buscar-lenguaje';

const todos = resultadosOmaha(omaha as unknown as PaqueteOmaha);

describe('buscarLenguaje (AMBO-275)', () => {
  it('junta los 42 problemas y los 76 objetivos, todos con su sistema', () => {
    expect(todos.length).toBe(42 + 76);
    expect(todos.every((r) => r.sistema === 'Omaha')).toBe(true);
  });

  it('busca en español sin tildes y en el nombre original', () => {
    expect(buscarLenguaje(todos, 'nutricion', null).map((r) => r.id)).toContain('omaha-nutrition');
    expect(buscarLenguaje(todos, 'WOUND', null).map((r) => r.id)).toContain('obj-dressing-change-wound-care');
  });

  it('filtra por dominio y deja solo problemas', () => {
    const ambientales = buscarLenguaje(todos, '', 'ambiental');
    expect(ambientales.length).toBe(4);
    expect(ambientales.every((r) => r.clase === 'Problema')).toBe(true);
  });

  it('sin texto ni dominio devuelve todo', () => {
    expect(buscarLenguaje(todos, '  ', null).length).toBe(todos.length);
  });
});
