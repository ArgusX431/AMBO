import { describe, it, expect } from 'vitest';
import { Ficha, PaqueteContenido } from './ficha.model';
import { MODULOS } from './modulos';
import { filtrarFichas } from '../utilidades/filtrar-fichas';
import indice from '../../../assets/contenido/indice.json';
import medicacion from '../../../assets/contenido/medicacion.json';
import emergencias from '../../../assets/contenido/emergencias.json';
import escalas from '../../../assets/escalas/escalas.json';
import checklists from '../../../assets/checklists/checklists.json';
import legal from '../../../assets/legal/legal.json';
import { PaqueteLegal } from './legal.model';
import { PaqueteChecklists } from './checklist.model';
import { PaqueteEscalas } from './escala.model';
import { calcularPuntaje } from '../utilidades/puntaje-escala';

/**
 * Revisa los JSON de contenido reales (no datos de prueba).
 * Al agregar un paquete nuevo: sumarlo a indice.json y también acá.
 */
const PAQUETES: Record<string, PaqueteContenido> = {
  medicacion: medicacion as unknown as PaqueteContenido,
  emergencias: emergencias as unknown as PaqueteContenido,
};

const MODULOS_VALIDOS = MODULOS.map((m) => m.id as string);
const NIVELES_VALIDOS = ['critico', 'precaucion', 'info'];

function problemasDeFicha(ficha: Ficha, moduloDelPaquete: string): string[] {
  const p: string[] = [];
  const quien = ficha.id || '(sin id)';
  if (!/^[a-z0-9-]+$/.test(ficha.id ?? '')) p.push(`${quien}: el id debe tener solo minúsculas, números y guiones`);
  if (ficha.modulo !== moduloDelPaquete) p.push(`${quien}: el módulo no coincide con el del paquete`);
  if (!ficha.titulo?.trim()) p.push(`${quien}: falta el título`);
  if (!Array.isArray(ficha.sinonimos)) p.push(`${quien}: sinonimos tiene que ser una lista`);
  if (ficha.categoria !== undefined && !ficha.categoria.trim()) p.push(`${quien}: la categoría no puede estar vacía`);
  for (const aviso of ficha.avisos ?? []) {
    if (!NIVELES_VALIDOS.includes(aviso.nivel)) p.push(`${quien}: nivel de aviso inválido "${aviso.nivel}"`);
    if (!aviso.texto?.trim()) p.push(`${quien}: aviso sin texto`);
  }
  if (!Array.isArray(ficha.cuerpo) || ficha.cuerpo.length === 0) p.push(`${quien}: el cuerpo está vacío`);
  for (const seccion of ficha.cuerpo ?? []) {
    if (!seccion.titulo?.trim()) p.push(`${quien}: una sección no tiene título`);
    if (!seccion.puntos?.length || seccion.puntos.some((x) => !x.trim())) p.push(`${quien}: sección "${seccion.titulo}" sin puntos`);
  }
  if (!ficha.fuente?.trim()) p.push(`${quien}: falta la fuente (es obligatoria)`);
  if (!ficha.autor?.trim()) p.push(`${quien}: falta el autor`);
  if (ficha.revisor !== null && !ficha.revisor?.trim()) p.push(`${quien}: revisor tiene que ser un nombre o null`);
  if (ficha.revisor && ficha.revisor === ficha.autor) p.push(`${quien}: el revisor tiene que ser distinto del autor`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ficha.fecha ?? '')) p.push(`${quien}: la fecha tiene que ser AAAA-MM-DD`);
  if (!Number.isInteger(ficha.version) || ficha.version < 1) p.push(`${quien}: la versión tiene que ser un entero desde 1`);
  return p;
}

describe('Contenido real (assets/contenido)', () => {
  it('indice.json lista exactamente los paquetes que se revisan acá', () => {
    expect([...indice.paquetes].sort()).toEqual(Object.keys(PAQUETES).sort());
  });

  for (const [nombre, paquete] of Object.entries(PAQUETES)) {
    describe(`${nombre}.json`, () => {
      it('pertenece a un módulo que existe', () => {
        expect(MODULOS_VALIDOS).toContain(paquete.modulo);
      });

      it('no tiene ids repetidos', () => {
        const ids = paquete.fichas.map((f) => f.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it('todas las fichas cumplen el modelo de contenido', () => {
        const problemas = paquete.fichas.flatMap((f) => problemasDeFicha(f, paquete.modulo));
        expect(problemas).toEqual([]);
      });
    });
  }

  it('en Medicación se encuentran las soluciones por su sigla (SF, RL, Dx 5 %)', () => {
    const fichas = PAQUETES['medicacion'].fichas;
    expect(filtrarFichas(fichas, 'SF').map((f) => f.id)).toContain('sol-sf-09');
    expect(filtrarFichas(fichas, 'RL').map((f) => f.id)).toContain('sol-ringer-lactato');
    expect(filtrarFichas(fichas, 'Dx 5 %').map((f) => f.id)).toContain('sol-dx-5');
  });

  it('las soluciones están agrupadas en cristaloides, hipertónicas, coloides y electrolitos', () => {
    const categorias = new Set(PAQUETES['medicacion'].fichas.map((f) => f.categoria));
    expect([...categorias]).toEqual(['Cristaloides', 'Soluciones hipertónicas', 'Coloides', 'Electrolitos concentrados']);
  });

  it('el ClK concentrado tiene el aviso crítico de "nunca en bolo"', () => {
    const clk = PAQUETES['medicacion'].fichas.find((f) => f.id === 'elec-clk');
    const critico = clk?.avisos.find((a) => a.nivel === 'critico');
    expect(critico?.texto.toLowerCase()).toContain('nunca en bolo');
  });
});

describe('Escalas reales (assets/escalas/escalas.json)', () => {
  const paquete = escalas as unknown as PaqueteEscalas;

  it('no tiene ids repetidos', () => {
    const ids = paquete.escalas.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const escala of paquete.escalas) {
    describe(escala.id, () => {
      it('tiene fuente, licencia, autor y un módulo válido', () => {
        expect(escala.fuente.trim()).not.toBe('');
        expect(escala.licencia.trim()).not.toBe('');
        expect(escala.autor.trim()).not.toBe('');
        expect(MODULOS_VALIDOS).toContain(escala.modulo);
        expect(escala.revisor === null || escala.revisor !== escala.autor).toBe(true);
      });

      it('cada ítem tiene al menos dos opciones con puntos numéricos', () => {
        for (const item of escala.items) {
          expect(item.opciones.length).toBeGreaterThanOrEqual(2);
          expect(item.opciones.every((o) => Number.isFinite(o.puntos) && o.texto.trim() !== '')).toBe(true);
        }
      });

      it('la interpretación cubre todos los puntajes posibles, sin huecos', () => {
        const { minimo, maximo } = calcularPuntaje(escala, {});
        for (let puntaje = minimo; puntaje <= maximo; puntaje++) {
          const rangos = escala.interpretacion.filter((i) => puntaje >= i.desde && puntaje <= i.hasta);
          expect(rangos.length, `puntaje ${puntaje}`).toBe(1);
        }
      });
    });
  }
});

describe('Listas de control reales (assets/checklists/checklists.json)', () => {
  const paquete = checklists as unknown as PaqueteChecklists;

  it('no tiene ids de lista repetidos', () => {
    const ids = paquete.checklists.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const lista of paquete.checklists) {
    describe(lista.id, () => {
      it('tiene fuente, autor y un módulo válido', () => {
        expect(lista.fuente.trim()).not.toBe('');
        expect(lista.autor.trim()).not.toBe('');
        expect(MODULOS_VALIDOS).toContain(lista.modulo);
      });

      it('cada sección tiene ítems y los ids de ítem no se repiten', () => {
        expect(lista.secciones.every((s) => s.items.length > 0 && s.titulo.trim() !== '')).toBe(true);
        const ids = lista.secciones.flatMap((s) => s.items.map((i) => i.id));
        expect(new Set(ids).size).toBe(ids.length);
      });
    });
  }

  it('el carro de paro no lista dosis: la medicación remite al listado del servicio', () => {
    const carro = paquete.checklists.find((l) => l.id === 'carro-de-paro')!;
    const textos = carro.secciones.flatMap((s) => s.items.map((i) => i.texto)).join(' ');
    expect(textos).not.toMatch(/\d+\s*(mg|mcg|ml|UI)\b/i);
    expect(textos).toContain('listado del servicio');
  });
});

describe('Documentos legales (assets/legal/legal.json)', () => {
  const paquete = legal as unknown as PaqueteLegal;

  it('tiene la política de privacidad y los términos de uso', () => {
    expect(paquete.documentos.map((d) => d.id)).toEqual(expect.arrayContaining(['privacidad', 'terminos']));
  });

  it('los términos aclaran que la app no reemplaza la indicación médica ni la historia clínica', () => {
    const terminos = paquete.documentos.find((d) => d.id === 'terminos')!;
    const texto = [terminos.resumen, ...terminos.secciones.flatMap((s) => s.parrafos)].join(' ');
    expect(texto).toMatch(/no reemplaza la indicación médica/i);
    expect(texto).toContain('historia clínica');
  });

  for (const doc of paquete.documentos) {
    it(`${doc.id}: tiene versión, fecha válida, resumen y secciones con texto`, () => {
      expect(doc.version).toBeGreaterThanOrEqual(1);
      expect(doc.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(doc.resumen.trim()).not.toBe('');
      expect(doc.secciones.length).toBeGreaterThan(0);
      expect(doc.secciones.every((s) => s.titulo.trim() !== '' && s.parrafos.length > 0)).toBe(true);
    });
  }
});

describe('Glasgow (AMBO-68)', () => {
  const glasgow = (escalas as unknown as PaqueteEscalas).escalas.find((e) => e.id === 'glasgow')!;

  it('O4, V5 y M6 suman 15; el rango es 3 a 15', () => {
    const resultado = calcularPuntaje(glasgow, { ocular: 3, verbal: 4, motora: 5 });
    expect(resultado.total).toBe(15);
    expect([resultado.minimo, resultado.maximo]).toEqual([3, 15]);
    expect(resultado.interpretacion?.texto).toContain('Leve');
  });

  it('tiene la licencia con el reconocimiento que piden los titulares', () => {
    expect(glasgow.licencia).toContain('Universidad de Glasgow');
    expect(glasgow.licencia).toContain('Teasdale');
    expect(glasgow.items.map((i) => i.abreviatura)).toEqual(['O', 'V', 'M']);
  });
});

describe('Algoritmos de RCP (emergencias.json)', () => {
  const fichas = (emergencias as unknown as PaqueteContenido).fichas;

  it('están los de adulto, pediátrico y neonatal', () => {
    expect(fichas.map((f) => f.id)).toEqual(['algoritmo-svb-adulto', 'algoritmo-svb-pediatrico', 'algoritmo-reanimacion-neonatal']);
  });

  it('cada uno indica la fuente y la versión de la guía, y no tiene dosis', () => {
    for (const ficha of fichas) {
      expect(ficha.fuente).toMatch(/Versión de las guías: \d{4}/);
      expect(JSON.stringify(ficha.cuerpo)).not.toMatch(/\d+\s*(mg|mcg|ml\/kg|mg\/kg)\b/i);
    }
  });
});
