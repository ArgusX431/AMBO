import { describe, it, expect } from 'vitest';
import { Ficha, PaqueteContenido } from './ficha.model';
import { MODULOS } from './modulos';
import { filtrarFichas } from '../utilidades/filtrar-fichas';
import indice from '../../../assets/contenido/indice.json';
import medicacion from '../../../assets/contenido/medicacion.json';
import emergencias from '../../../assets/contenido/emergencias.json';
import vademecum from '../../../assets/contenido/vademecum.json';
import valoracion from '../../../assets/contenido/valoracion.json';
import laboratorio from '../../../assets/contenido/laboratorio.json';
import neurologica from '../../../assets/contenido/neurologica.json';
import vias from '../../../assets/contenido/vias.json';
import ostomias from '../../../assets/contenido/ostomias.json';
import heridas from '../../../assets/contenido/heridas.json';
import patologias from '../../../assets/contenido/patologias.json';
import cuidadosSistema from '../../../assets/contenido/cuidados-sistema.json';
import dietas from '../../../assets/contenido/dietas.json';
import movilizacion from '../../../assets/contenido/movilizacion.json';
import postMortem from '../../../assets/contenido/post-mortem.json';
import neonatologia from '../../../assets/contenido/neonatologia.json';
import quirofano from '../../../assets/contenido/quirofano.json';
import aislamientos from '../../../assets/contenido/aislamientos.json';
import cortopunzante from '../../../assets/contenido/cortopunzante.json';
import residuos from '../../../assets/contenido/residuos.json';
import vacunas from '../../../assets/contenido/vacunas.json';
import legislacion from '../../../assets/contenido/legislacion.json';
import practicas from '../../../assets/contenido/practicas.json';
import casos from '../../../assets/contenido/casos.json';
import { AVISO_CASO, SECCIONES_CASO, SERVICIOS_CASOS } from './casos';
import { SECCIONES_PRACTICA, SERVICIOS_PRACTICA } from './practicas';
import { JURISDICCIONES, SECCIONES_LEY, SITIOS_OFICIALES } from './legislacion';
import { GRUPOS_VACUNAS } from './vacunas';
import { GRUPOS_RESIDUOS } from './residuos';
import { GRUPOS_AISLAMIENTOS } from './aislamientos';
import { GRUPOS_MOVILIZACION } from './movilizacion';
import { GRUPOS_DIETAS } from './dietas';
import { SISTEMAS_CUIDADOS } from './cuidados-sistema';
import { SERVICIOS_PATOLOGIAS } from './patologias';
import escalas from '../../../assets/escalas/escalas.json';
import checklists from '../../../assets/checklists/checklists.json';
import legal from '../../../assets/legal/legal.json';
import { PaqueteLegal } from './legal.model';
import { PaqueteChecklists } from './checklist.model';
import { PaqueteEscalas } from './escala.model';
import { calcularPuntaje } from '../utilidades/puntaje-escala';
import tablas from '../../../assets/tablas/tablas.json';
import bandejas from '../../../assets/bandejas/bandejas.json';
import { PaqueteBandejas } from './bandeja.model';
import { PaqueteTablas } from './tabla.model';
import estadiosLpp from '../../../assets/heridas/estadios-lpp.json';
import apositos from '../../../assets/heridas/apositos.json';
import { PaqueteEstadiosLpp } from './estadio-lpp.model';
import { PaqueteApositos } from './aposito.model';
import { routes } from '../../app.routes';

/**
 * Revisa los JSON de contenido reales (no datos de prueba).
 * Al agregar un paquete nuevo: sumarlo a indice.json y también acá.
 */
const PAQUETES: Record<string, PaqueteContenido> = {
  medicacion: medicacion as unknown as PaqueteContenido,
  emergencias: emergencias as unknown as PaqueteContenido,
  vademecum: vademecum as unknown as PaqueteContenido,
  valoracion: valoracion as unknown as PaqueteContenido,
  laboratorio: laboratorio as unknown as PaqueteContenido,
  neurologica: neurologica as unknown as PaqueteContenido,
  vias: vias as unknown as PaqueteContenido,
  ostomias: ostomias as unknown as PaqueteContenido,
  heridas: heridas as unknown as PaqueteContenido,
  patologias: patologias as unknown as PaqueteContenido,
  'cuidados-sistema': cuidadosSistema as unknown as PaqueteContenido,
  dietas: dietas as unknown as PaqueteContenido,
  movilizacion: movilizacion as unknown as PaqueteContenido,
  'post-mortem': postMortem as unknown as PaqueteContenido,
  neonatologia: neonatologia as unknown as PaqueteContenido,
  quirofano: quirofano as unknown as PaqueteContenido,
  aislamientos: aislamientos as unknown as PaqueteContenido,
  cortopunzante: cortopunzante as unknown as PaqueteContenido,
  residuos: residuos as unknown as PaqueteContenido,
  vacunas: vacunas as unknown as PaqueteContenido,
  legislacion: legislacion as unknown as PaqueteContenido,
  practicas: practicas as unknown as PaqueteContenido,
  casos: casos as unknown as PaqueteContenido,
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
    for (const e of seccion.irA ?? []) {
      if (!e.texto?.trim() || !e.ruta?.startsWith('/')) p.push(`${quien}: enlace interno inválido en "${seccion.titulo}"`);
    }
  }
  for (const c of ficha.cie11 ?? []) {
    if (!/^[0-9A-Z]{4}(\.[0-9A-Z]{1,2})?(–[0-9A-Z]{4})?$/.test(c.codigo ?? '')) p.push(`${quien}: código CIE-11 con formato inválido "${c.codigo}"`);
    if (!/^\d+$/.test(c.id ?? '')) p.push(`${quien}: el id de la entidad CIE-11 tiene que ser numérico`);
    if (!c.titulo?.trim()) p.push(`${quien}: código CIE-11 sin título`);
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

  it('las soluciones están agrupadas en cristaloides, hipertónicas, coloides y electrolitos (y van primero)', () => {
    const categorias = new Set(PAQUETES['medicacion'].fichas.map((f) => f.categoria));
    expect([...categorias].slice(0, 4)).toEqual(['Cristaloides', 'Soluciones hipertónicas', 'Coloides', 'Electrolitos concentrados']);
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

describe('Vencimientos del carro de paro (AMBO-97)', () => {
  it('el carro de paro tiene la sección de vencimientos', () => {
    const carro = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'carro-de-paro')!;
    expect(carro.conVencimientos).toBe(true);
  });

  it('la política de privacidad menciona que se guardan los vencimientos', () => {
    const politica = (legal as unknown as PaqueteLegal).documentos.find((d) => d.id === 'privacidad')!;
    expect(JSON.stringify(politica)).toContain('vencimiento');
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

describe('Fichas de soluciones (AMBO-59)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas;
  const CATEGORIAS_SOLUCIONES = ['Cristaloides', 'Soluciones hipertónicas', 'Coloides', 'Electrolitos concentrados'];
  const vigentes = fichas.filter((f) => CATEGORIAS_SOLUCIONES.includes(f.categoria ?? '') && f.id !== 'col-almidones');

  it('todas las soluciones vigentes piden verificar con el rótulo del producto', () => {
    for (const f of vigentes) expect(f.avisos.some((a) => a.texto.includes('rótulo')), f.id).toBe(true);
  });

  it('las soluciones vigentes tienen datos rápidos', () => {
    for (const f of vigentes) expect(f.datos?.length ?? 0, f.id).toBeGreaterThan(0);
  });

  it('los cristaloides indican composición por litro, osmolaridad y tonicidad', () => {
    for (const f of fichas.filter((x) => x.categoria === 'Cristaloides')) {
      expect(f.datos!.map((d) => d.etiqueta), f.id).toEqual(['Composición por litro', 'Osmolaridad', 'Tonicidad']);
    }
  });

  it('el ClK usa el aviso de seguridad destacado (crítico) en primer lugar', () => {
    const clk = fichas.find((f) => f.id === 'elec-clk')!;
    expect(clk.avisos[0].nivel).toBe('critico');
  });
});

describe('Soluciones para calculadora y balance (AMBO-64)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas;

  it('los cristaloides se pueden pasar a la calculadora y al balance', () => {
    for (const f of fichas.filter((x) => x.categoria === 'Cristaloides')) expect(f.usarEnCalculos, f.id).toBe(true);
  });

  it('los almidones (retirados) y los electrolitos concentrados no', () => {
    expect(fichas.find((f) => f.id === 'col-almidones')?.usarEnCalculos).toBeUndefined();
    for (const f of fichas.filter((x) => x.categoria === 'Electrolitos concentrados')) expect(f.usarEnCalculos).toBeUndefined();
  });
});

describe('Alto riesgo (AMBO-121)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas;

  it('los electrolitos concentrados, la glucosa al 25 y 50 % y el NaCl 3 % están marcados como alto riesgo', () => {
    for (const id of ['elec-clk', 'elec-nacl-20', 'elec-sulfato-magnesio', 'sol-dx-25', 'sol-dx-50', 'sol-nacl-3']) {
      expect(fichas.find((f) => f.id === id)?.altoRiesgo, id).toBe(true);
    }
  });

  it('la solución fisiológica no es de alto riesgo', () => {
    expect(fichas.find((f) => f.id === 'sol-sf-09')?.altoRiesgo).toBeUndefined();
  });
});

describe('Alto riesgo y LASA: contenido (AMBO-122)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Alto riesgo y LASA');

  it('tiene alto riesgo, LASA y doble chequeo, con sus fuentes', () => {
    expect(fichas.map((f) => f.id)).toEqual(['seg-alto-riesgo', 'seg-lasa', 'seg-doble-chequeo']);
    for (const f of fichas) expect(f.fuente).toMatch(/ISMP/);
  });

  it('se encuentran buscando por sigla', () => {
    const todas = (medicacion as unknown as PaqueteContenido).fichas;
    expect(filtrarFichas(todas, 'LASA').map((f) => f.id)).toContain('seg-lasa');
    expect(filtrarFichas(todas, 'alta alerta').map((f) => f.id)).toContain('seg-alto-riesgo');
  });
});

describe('Tablas reales (assets/tablas/tablas.json)', () => {
  const paquete = tablas as unknown as PaqueteTablas;

  it('no tiene ids repetidos', () => {
    const ids = paquete.tablas.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const tabla of paquete.tablas) {
    describe(tabla.id, () => {
      it('tiene fuente, autor, módulo válido y avisos con nivel válido', () => {
        expect(tabla.fuente.trim()).not.toBe('');
        expect(tabla.autor.trim()).not.toBe('');
        expect(MODULOS_VALIDOS).toContain(tabla.modulo);
        for (const a of tabla.avisos) expect(NIVELES_VALIDOS).toContain(a.nivel);
      });

      it('si se puede personalizar el color, todas las filas tienen id y color', () => {
        if (!tabla.colorPersonalizable) return;
        for (const fila of tabla.filas) expect(fila.id && fila.color, JSON.stringify(fila.celdas)).toBeTruthy();
      });

      it('cada fila completa la primera columna y usa solo columnas que existen', () => {
        const ids = tabla.columnas.map((c) => c.id);
        for (const fila of tabla.filas) {
          expect(fila.celdas[ids[0]]?.trim()).toBeTruthy();
          for (const clave of Object.keys(fila.celdas)) expect(ids).toContain(clave);
          if (fila.color) expect(fila.color.hex).toMatch(/^#[0-9a-f]{6}$/i);
        }
      });

      it('no tiene dosis de medicamentos', () => {
        expect(JSON.stringify(tabla.filas)).not.toMatch(/\d+\s*(mg\/kg|UI\/kg|mcg\/kg)\b/i);
      });
    });
  }

  it('AMBO-132: calibres de 14 G (naranja) a 24 G (amarillo)', () => {
    const calibres = paquete.tablas.find((t) => t.id === 'calibres-cateteres')!;
    expect(calibres.filas.map((f) => `${f.celdas['calibre']} ${f.color?.nombre}`)).toEqual([
      '14 G naranja', '16 G gris', '18 G verde', '20 G rosa', '22 G azul', '24 G amarillo',
    ]);
  });
});

describe('Oxigenoterapia (AMBO-154)', () => {
  const tabla = (tablas as unknown as PaqueteTablas).tablas.find((t) => t.id === 'oxigenoterapia-dispositivos')!;

  it('tiene los dispositivos con flujo y FiO2', () => {
    expect(tabla.filas.length).toBeGreaterThanOrEqual(5);
    for (const f of tabla.filas) {
      expect(f.celdas['flujo']).toBeTruthy();
      expect(f.celdas['fio2']).toBeTruthy();
    }
  });

  it('muestra el aviso del fabricante sobre los colores Venturi', () => {
    expect(tabla.avisos.some((a) => a.texto.includes('Venturi') && a.texto.includes('fabricante'))).toBe(true);
  });
});

describe('Tubos de laboratorio (AMBO-167)', () => {
  const tabla = (tablas as unknown as PaqueteTablas).tablas.find((t) => t.id === 'tubos-laboratorio')!;

  it('cada tubo tiene color, aditivo y estudios', () => {
    for (const f of tabla.filas) {
      expect(f.color?.hex, f.id).toBeTruthy();
      expect(f.celdas['aditivo']).toBeTruthy();
      expect(f.celdas['estudios']).toBeTruthy();
    }
  });

  it('el citrato (celeste) va antes que el EDTA (lila) en el orden de extracción', () => {
    const tapas = tabla.filas.map((f) => f.color?.nombre);
    expect(tapas.indexOf('celeste')).toBeLessThan(tapas.indexOf('lila'));
  });

  it('AMBO-332: los colores se pueden personalizar y cada tubo tiene un id único', () => {
    expect(tabla.colorPersonalizable).toBe(true);
    const ids = tabla.filas.map((f) => f.id);
    expect(ids.every((id) => !!id)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(tabla.columnas[0].id).toBe('aditivo');
  });
});

describe('Accesos venosos: contenido (AMBO-133)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Accesos venosos');

  it('tiene periférico, CVC, PICC e implantable, con fuentes', () => {
    expect(fichas.map((f) => f.id)).toEqual(['av-periferico', 'av-cvc', 'av-picc', 'av-implantable']);
    for (const f of fichas) expect(f.fuente).toMatch(/CDC/);
  });

  it('todas aclaran que los cambios siguen el protocolo de la institución', () => {
    for (const f of fichas) expect(f.avisos.some((a) => a.texto.includes('protocolo')), f.id).toBe(true);
  });
});

describe('Insulinas: tabla (AMBO-124)', () => {
  const tabla = (tablas as unknown as PaqueteTablas).tablas.find((t) => t.id === 'insulinas-tipos')!;

  it('cada tipo tiene inicio, pico y duración', () => {
    for (const f of tabla.filas) {
      expect(f.celdas['inicio'], f.celdas['tipo']).toBeTruthy();
      expect(f.celdas['pico']).toBeTruthy();
      expect(f.celdas['duracion']).toBeTruthy();
    }
  });

  it('pide verificar con el prospecto y recuerda que es de alto riesgo', () => {
    expect(tabla.avisos.some((a) => a.texto.includes('prospecto'))).toBe(true);
    expect(tabla.avisos.some((a) => a.nivel === 'critico' && a.texto.includes('alto riesgo'))).toBe(true);
  });
});

describe('Insulinas: contenido (AMBO-126)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Insulinas');

  it('tiene técnica, conservación e hipoglucemia, con fuentes', () => {
    expect(fichas.map((f) => f.id)).toEqual(['ins-tecnica', 'ins-conservacion', 'ins-hipoglucemia']);
    for (const f of fichas) expect(f.fuente).toMatch(/ADA/);
  });

  it('la técnica y la conservación se marcan como alto riesgo (todas las insulinas lo son)', () => {
    expect(fichas.filter((f) => f.altoRiesgo).map((f) => f.id)).toEqual(['ins-tecnica', 'ins-conservacion']);
  });

  it('no indica dosis de insulina ni de glucosa', () => {
    expect(JSON.stringify(fichas)).not.toMatch(/\d+\s*(UI|unidades|g de glucosa|ml de dextrosa)\b/i);
  });
});

describe('Control pretransfusional (AMBO-136)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'pretransfusional')!;

  it('está en el bloque de medicación y tiene identificación y doble chequeo', () => {
    expect(lista.modulo).toBe('medicacion');
    const ids = lista.secciones.flatMap((s) => s.items.map((i) => i.id));
    expect(ids).toEqual(expect.arrayContaining(['pulsera', 'preguntar', 'coincidencia', 'doble-chequeo']));
  });

  it('no pide escribir datos del paciente: solo pasos para tildar', () => {
    for (const s of lista.secciones) for (const i of s.items) expect(Object.keys(i).sort()).toEqual(expect.arrayContaining(['id', 'texto']));
    expect(JSON.stringify(lista)).not.toMatch(/"(nombre|dni|documento)"\s*:/i);
  });
});

describe('Hemoterapia: contenido (AMBO-137)', () => {
  const fichas = (medicacion as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Hemoterapia');

  it('tiene grupos y compatibilidad, hemocomponentes y reacción transfusional, con fuentes', () => {
    expect(fichas.map((f) => f.id)).toEqual(['hem-grupos', 'hem-componentes', 'hem-reaccion']);
    for (const f of fichas) expect(f.fuente).toMatch(/OMS/);
  });

  it('la reacción transfusional usa el aviso crítico de detener la transfusión', () => {
    const reaccion = fichas.find((f) => f.id === 'hem-reaccion')!;
    expect(reaccion.avisos[0]).toMatchObject({ nivel: 'critico' });
    expect(reaccion.avisos[0].texto).toContain('detener la transfusión');
  });
});

describe('Bandejas (assets/bandejas/bandejas.json)', () => {
  const paquete = bandejas as unknown as PaqueteBandejas;

  it('están las 6 bandejas del proyecto', () => {
    expect(paquete.bandejas.map((b) => b.id)).toEqual(['nebulizacion', 'sondaje-vesical', 'sng', 'curaciones', 'extraccion', 'canalizacion']);
  });

  it('las bandejas disponibles tienen fuente y elementos completos, con ids únicos', () => {
    for (const b of paquete.bandejas.filter((x) => x.disponible)) {
      expect(b.fuente.trim(), b.id).not.toBe('');
      const ids = b.elementos.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const e of b.elementos) {
        expect(e.nombre.trim() && e.funcion.trim() && e.guardado.trim(), e.id).toBeTruthy();
        expect(Array.isArray(e.otrosNombres)).toBe(true);
        expect('foto' in e).toBe(false);
      }
    }
  });
});

describe('Colores personalizados (AMBO-332)', () => {
  it('la política de privacidad menciona que se guardan los colores personalizados', () => {
    const politica = (legal as unknown as PaqueteLegal).documentos.find((d) => d.id === 'privacidad')!;
    expect(JSON.stringify(politica)).toContain('colores que personalices');
  });
});

describe('Escala EVA del dolor (AMBO-70)', () => {
  const eva = (escalas as unknown as PaqueteEscalas).escalas.find((e) => e.id === 'eva-dolor')!;

  it('va del 0 al 10 con un solo ítem', () => {
    expect(eva.items.length).toBe(1);
    expect(eva.items[0].opciones.map((o) => o.puntos)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('de 7 a 10 es dolor intenso y se marca como crítico', () => {
    const intenso = eva.interpretacion.find((i) => i.desde === 7)!;
    expect(intenso.hasta).toBe(10);
    expect(intenso.nivel).toBe('critico');
  });
});

describe('Vademécum (AMBO-112)', () => {
  const fichas = (vademecum as unknown as PaqueteContenido).fichas;
  const DATOS_OBLIGATORIOS = ['Familia', 'Presentación', 'Vías'];
  const DOSIS = /mg\s*\/\s*kg|dosis (adulto|pediátrica|máxima|usual)|c\/\s*\d+\s*h|cada \d+\s*h(s|oras)?\b/i;

  it('cada ficha tiene familia, presentación y vías, y cita la guía del Hospital Posadas', () => {
    for (const f of fichas) {
      const etiquetas = (f.datos ?? []).map((d) => d.etiqueta);
      for (const e of DATOS_OBLIGATORIOS) expect(etiquetas, `${f.id}: falta ${e}`).toContain(e);
      expect(f.fuente, f.id).toContain('Posadas');
      expect(f.modulo).toBe('medicacion');
    }
  });

  it('ninguna ficha tiene dosis y todas avisan verificar con la institución', () => {
    for (const f of fichas) {
      expect(JSON.stringify(f), f.id).not.toMatch(DOSIS);
      expect(f.avisos.some((a) => a.texto.startsWith('Sin dosis')), f.id).toBe(true);
    }
  });
});

describe('Vademécum: enlace al VNM de ANMAT (AMBO-113)', () => {
  const VNM = 'http://anmatvademecum.servicios.pami.org.ar/index.html';

  it('cada ficha del vademécum enlaza a la consulta oficial del Vademécum Nacional', () => {
    for (const f of (vademecum as unknown as PaqueteContenido).fichas) {
      expect(f.enlaces?.map((e) => e.url), f.id).toContain(VNM);
    }
  });

  it('todos los enlaces del contenido son direcciones web completas', () => {
    for (const p of Object.values(PAQUETES)) {
      for (const f of p.fichas) for (const e of f.enlaces ?? []) expect(e.url, f.id).toMatch(/^https?:\/\//);
    }
  });
});

describe('Vademécum completo (AMBO-119)', () => {
  it('tiene los 50 fármacos de la lista, sin repetir', () => {
    const fichas = (vademecum as unknown as PaqueteContenido).fichas;
    expect(fichas.length).toBe(50);
    expect(new Set(fichas.map((f) => f.id)).size).toBe(50);
  });
});

describe('Autor de los borradores (AMBO-334)', () => {
  const TODOS: unknown[] = [medicacion, emergencias, valoracion, laboratorio, neurologica, vias, ostomias, heridas, patologias, cuidadosSistema, dietas, movilizacion, postMortem, neonatologia, quirofano, aislamientos, cortopunzante, residuos, vacunas, legislacion, practicas, casos, estadiosLpp, apositos, escalas, checklists, tablas, bandejas];

  function autores(valor: unknown, encontrados: string[] = []): string[] {
    if (Array.isArray(valor)) valor.forEach((v) => autores(v, encontrados));
    else if (valor && typeof valor === 'object') {
      for (const [clave, v] of Object.entries(valor)) {
        if (clave === 'autor' && typeof v === 'string' && v) encontrados.push(v);
        else autores(v, encontrados);
      }
    }
    return encontrados;
  }

  it('todos los autores del contenido son "Equipo Ambo"', () => {
    const lista = autores(TODOS);
    expect(lista.length).toBeGreaterThan(40);
    expect([...new Set(lista)]).toEqual(['Equipo Ambo']);
  });
});

describe('Alto riesgo: Anexo IX de la guía del Hospital Posadas (AMBO-336)', () => {
  const ficha = (medicacion as unknown as PaqueteContenido).fichas.find((f) => f.id === 'seg-alto-riesgo') as Ficha;
  const titulos = () => (ficha.cuerpo ?? []).map((s) => s.titulo);
  const texto = () => JSON.stringify(ficha);

  it('suma los tres principios, los grupos que más errores concentran y los errores comunes', () => {
    expect(titulos()).toEqual(
      expect.arrayContaining([
        'Tres principios para prevenir errores',
        'Los grupos que más errores concentran (guía del Hospital Posadas)',
        'Errores comunes',
        'Medidas de seguridad',
      ]),
    );
  });

  it('nombra los grupos marcados en la guía', () => {
    for (const grupo of ['Anticoagulantes orales', 'cloruro de potasio', 'Insulinas', 'epidural o intratecal', 'Metotrexato', 'Opioides', 'Paracetamol']) {
      expect(texto().toLowerCase()).toContain(grupo.toLowerCase());
    }
  });

  it('cita la guía, no trae dosis y sube la versión', () => {
    expect(ficha.fuente).toContain('Posadas');
    expect(ficha.fuente).toContain('Anexo IX');
    expect(texto()).not.toMatch(/mg\s*\/\s*kg|\d+\s*mEq\s*\/\s*h|\d+\s*-\s*\d+\s*g diarios|c\/\s*\d+\s*h/i);
    expect(ficha.version).toBeGreaterThanOrEqual(2);
    expect(ficha.revisor).toBeNull();
  });
});

describe('Valoración por sistemas: checklist (AMBO-140)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'valoracion-por-sistemas')!;

  it('está en el bloque de valoración', () => {
    expect(lista).toBeDefined();
    expect(lista.modulo).toBe('valoracion');
  });

  it('tiene una sección por cada sistema pedido en la tarjeta', () => {
    const titulos = lista.secciones.map((s) => s.titulo);
    for (const sistema of ['Neurológico', 'Respiratorio', 'Cardiovascular', 'Digestivo', 'Genitourinario', 'Tegumentario', 'Osteomuscular']) {
      expect(titulos.some((t) => t.startsWith(sistema))).toBe(true);
    }
  });

  it('no pide datos del paciente y queda sin revisar', () => {
    expect(lista.descripcion).toContain('no se guardan datos del paciente');
    expect(lista.revisor).toBeNull();
    expect(lista.autor).toBe('Equipo Ambo');
  });
});

describe('Valoración por sistemas: contenido (AMBO-141)', () => {
  const fichas = (valoracion as unknown as PaqueteContenido).fichas;

  it('tiene una ficha por sistema, todas en la misma categoría', () => {
    expect(fichas.map((f) => f.id)).toEqual([
      'sistema-neurologico',
      'sistema-respiratorio',
      'sistema-cardiovascular',
      'sistema-digestivo',
      'sistema-genitourinario',
      'sistema-tegumentario',
      'sistema-osteomuscular',
    ]);
    expect(new Set(fichas.map((f) => f.categoria))).toEqual(new Set(['Valoración por sistemas']));
  });

  it('cada ficha explica cómo valorar, lo esperable, cuándo avisar y qué registrar, con fuente', () => {
    for (const ficha of fichas) {
      const titulos = ficha.cuerpo.map((s) => s.titulo);
      expect(titulos).toEqual(expect.arrayContaining(['Cómo valorarlo', 'Lo esperable', 'Avisar si aparece', 'Qué registrar']));
      expect(ficha.fuente).toMatch(/https?:\/\//);
      expect(ficha.revisor).toBeNull();
    }
  });
});

describe('Estadios de lesiones por presión (AMBO-162)', () => {
  const d = estadiosLpp as unknown as PaqueteEstadiosLpp;

  it('trae los seis estadios, sin repetir, cada uno con aspecto y cuidados', () => {
    expect(d.estadios.map((e) => e.id)).toEqual(['estadio-1', 'estadio-2', 'estadio-3', 'estadio-4', 'no-estadificable', 'tejidos-profundos']);
    for (const e of d.estadios) {
      expect(e.aspecto.length).toBeGreaterThan(0);
      expect(e.cuidados.length).toBeGreaterThan(0);
      expect(e.dibujo).toBe(e.id);
    }
  });

  it('cita la fuente, el autor es el equipo y queda sin revisar', () => {
    expect(d.fuente).toContain('Pressure Injury Staging');
    expect(d.autor).toBe('Equipo Ambo');
    expect(d.revisor).toBeNull();
  });
});

describe('Heridas: checklist de valoración (AMBO-163)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'valoracion-heridas')!;

  it('está en Cuidados generales', () => {
    expect(lista).toBeDefined();
    expect(lista.modulo).toBe('cuidados');
  });

  it('cubre lo que pide la tarjeta: tamaño, lecho, exudado, bordes, piel perilesional e infección', () => {
    const titulos = lista.secciones.map((s) => s.titulo);
    for (const parte of ['Localización y tamaño', 'Lecho', 'Exudado', 'Bordes', 'Piel perilesional', 'Signos de infección']) {
      expect(titulos).toContain(parte);
    }
  });

  it('no guarda datos del paciente y queda sin revisar', () => {
    expect(lista.descripcion).toContain('no se guardan datos del paciente');
    expect(lista.autor).toBe('Equipo Ambo');
    expect(lista.revisor).toBeNull();
  });
});

describe('Toma de muestras: contenido (AMBO-172)', () => {
  const fichas = (laboratorio as unknown as PaqueteContenido).fichas;

  it('trae las muestras que pide la tarjeta', () => {
    const ids = fichas.map((f) => f.id);
    for (const id of ['muestra-hemocultivos', 'muestra-urocultivo', 'muestra-glucemia-capilar']) expect(ids).toContain(id);
    expect(new Set(fichas.map((f) => f.categoria))).toEqual(new Set(['Toma de muestras']));
  });

  it('cada ficha indica su fuente y recuerda seguir al laboratorio', () => {
    for (const f of fichas) {
      expect(f.fuente.trim().length).toBeGreaterThan(10);
      expect(JSON.stringify(f.avisos)).toContain('laboratorio');
      expect(f.revisor).toBeNull();
    }
  });

  it('el urocultivo con sonda nunca se toma de la bolsa', () => {
    const uro = fichas.find((f) => f.id === 'muestra-urocultivo')!;
    expect(JSON.stringify(uro.cuerpo)).toContain('Nunca tomar la muestra de la bolsa colectora');
  });
});

describe('Procedimientos paso a paso (AMBO-149)', () => {
  const procedimientos = (checklists as unknown as PaqueteChecklists).checklists.filter((l) => l.modulo === 'procedimientos');

  it('hay procedimientos paso a paso en el bloque, con fuente y sin datos del paciente', () => {
    expect(procedimientos.map((p) => p.id)).toEqual(expect.arrayContaining(['proc-canalizacion', 'proc-extraccion', 'proc-nebulizacion']));
    for (const p of procedimientos) {
      expect(p.pasoAPaso).toBe(true);
      expect(p.fuente.trim()).not.toBe('');
      expect(p.descripcion).toContain('no se guardan datos del paciente');
      expect(p.revisor).toBeNull();
    }
  });
});

describe('Procedimientos enlazados con su bandeja (AMBO-150)', () => {
  it('cada bandeja que nombra un procedimiento existe', () => {
    const ids = new Set((bandejas as unknown as PaqueteBandejas).bandejas.map((b) => b.id));
    const conBandeja = (checklists as unknown as PaqueteChecklists).checklists.filter((l) => l.bandeja);
    expect(conBandeja.length).toBeGreaterThanOrEqual(3);
    for (const l of conBandeja) expect(ids.has(l.bandeja!), l.id).toBe(true);
  });
});

describe('Procedimientos: lavado de manos, EPP y curaciones (AMBO-151)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists;

  it('están los tres, paso a paso y con fuente', () => {
    for (const id of ['proc-lavado-manos', 'proc-epp', 'proc-curacion']) {
      const p = lista.find((l) => l.id === id)!;
      expect(p, id).toBeDefined();
      expect(p.pasoAPaso).toBe(true);
      expect(p.fuente.trim()).not.toBe('');
    }
  });

  it('la higiene de manos trae los 5 momentos y la curación enlaza su bandeja', () => {
    const manos = lista.find((l) => l.id === 'proc-lavado-manos')!;
    expect(manos.secciones[0].items.length).toBe(5);
    expect(lista.find((l) => l.id === 'proc-curacion')!.bandeja).toBe('curaciones');
  });
});

describe('Procedimientos: sondas, aspiración y drenajes (AMBO-152)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists;

  it('están los cuatro, paso a paso y con fuente', () => {
    for (const id of ['proc-sondaje-vesical', 'proc-sng', 'proc-aspiracion', 'proc-drenajes']) {
      const p = lista.find((l) => l.id === id)!;
      expect(p, id).toBeDefined();
      expect(p.pasoAPaso).toBe(true);
      expect(p.fuente.trim()).not.toBe('');
    }
  });

  it('las sondas enlazan su bandeja y la SNG no se confirma solo auscultando', () => {
    expect(lista.find((l) => l.id === 'proc-sondaje-vesical')!.bandeja).toBe('sondaje-vesical');
    const sng = lista.find((l) => l.id === 'proc-sng')!;
    expect(sng.bandeja).toBe('sng');
    expect(JSON.stringify(sng)).toContain('no es un método seguro');
  });

  it('los textos de los pasos no traen número propio (la lista ya numera)', () => {
    for (const p of lista.filter((l) => l.pasoAPaso)) {
      for (const s of p.secciones) for (const i of s.items) expect(i.texto, i.id).not.toMatch(/^\d+[.)]\s/);
    }
  });
});

describe('Oxigenoterapia: administración y cuidados (AMBO-155)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists;
  const o2 = lista.find((l) => l.id === 'proc-oxigenoterapia')!;

  it('es un procedimiento paso a paso con fuente y remite a la tabla de dispositivos', () => {
    expect(o2.pasoAPaso).toBe(true);
    expect(o2.modulo).toBe('procedimientos');
    expect(o2.fuente).toContain('BTS');
    expect(o2.descripcion).toContain('Oxigenoterapia: dispositivos');
    const tabla = (tablas as unknown as PaqueteTablas).tablas.find((t) => t.id === 'oxigenoterapia-dispositivos');
    expect(tabla).toBeDefined();
  });

  it('cubre objetivo de saturación, piel y seguridad con el fuego', () => {
    const texto = JSON.stringify(o2);
    for (const tema of ['objetivo', 'piel', 'fumar']) expect(texto).toContain(tema);
  });
});

describe('Regla de pupilas (AMBO-146)', () => {
  it('la política de privacidad menciona que se guarda la calibración de la pantalla', () => {
    const politica = (legal as unknown as PaqueteLegal).documentos.find((d) => d.id === 'privacidad')!;
    expect(JSON.stringify(politica)).toContain('calibración de la pantalla');
  });
});

describe('Escala de corrección cargada por el usuario (AMBO-125)', () => {
  it('la política de privacidad menciona que se guarda la escala que cargues', () => {
    const politica = (legal as unknown as PaqueteLegal).documentos.find((d) => d.id === 'privacidad')!;
    expect(JSON.stringify(politica)).toContain('escala de corrección de insulina que cargues');
    expect(politica.version).toBeGreaterThanOrEqual(5);
  });
});

describe('Evaluación neurológica: módulo (AMBO-144)', () => {
  const fichas = (neurologica as unknown as PaqueteContenido).fichas;

  it('es un paquete del motor de fichas, en Valoración, con su categoría', () => {
    expect(fichas.length).toBeGreaterThan(0);
    for (const f of fichas) {
      expect(f.modulo).toBe('valoracion');
      expect(f.categoria).toBe('Evaluación neurológica');
      expect(f.fuente.trim()).not.toBe('');
    }
  });
});

describe('Evaluación neurológica: contenido (AMBO-147)', () => {
  const fichas = (neurologica as unknown as PaqueteContenido).fichas;

  it('cubre conciencia, fuerza, sensibilidad, pupilas y ACV', () => {
    expect(fichas.map((f) => f.id)).toEqual(['neuro-conciencia', 'neuro-fuerza', 'neuro-sensibilidad', 'neuro-pupilas', 'neuro-acv']);
  });

  it('la escala de fuerza va de 0 a 5 y el ACV pide anotar la hora', () => {
    const fuerza = JSON.stringify(fichas.find((f) => f.id === 'neuro-fuerza'));
    expect(fuerza).toContain('0: no hay contracción');
    expect(fuerza).toContain('5: fuerza normal');
    expect(JSON.stringify(fichas.find((f) => f.id === 'neuro-acv'))).toContain('se lo vio bien por última vez');
  });
});

describe('Vías de administración: módulo (AMBO-128)', () => {
  const fichas = (vias as unknown as PaqueteContenido).fichas;

  it('es un paquete del motor de fichas, en Medicación, con fuente y sin dosis', () => {
    expect(fichas.length).toBeGreaterThan(0);
    for (const f of fichas) {
      expect(f.modulo).toBe('medicacion');
      expect(f.categoria).toBe('Vías de administración');
      expect(f.fuente.trim()).not.toBe('');
      expect(JSON.stringify(f)).not.toMatch(/mg\s*\/\s*kg/i);
    }
  });

  it('la intramuscular trae sitios, ángulo y volúmenes', () => {
    const im = JSON.stringify(fichas.find((f) => f.id === 'via-im'));
    for (const t of ['Ventroglúteo', '90°', 'Volúmenes']) expect(im).toContain(t);
  });
});

describe('Vías de administración: contenido (AMBO-130)', () => {
  const fichas = (vias as unknown as PaqueteContenido).fichas;

  it('cubre IM, SC, ID, EV y oral/sublingual', () => {
    expect(fichas.map((f) => f.id)).toEqual(['via-im', 'via-sc', 'via-id', 'via-ev', 'via-oral-sl']);
  });

  it('cada vía dice su ángulo cuando es inyectable', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'via-sc'))).toContain('45° a 90°');
    expect(JSON.stringify(fichas.find((f) => f.id === 'via-id'))).toContain('10° a 15°');
  });
});

describe('Ostomías y traqueostomía: módulo (AMBO-157)', () => {
  const fichas = (ostomias as unknown as PaqueteContenido).fichas;

  it('es un paquete del motor de fichas, en Cuidados, con fuente y signos de alarma', () => {
    expect(fichas.length).toBeGreaterThan(0);
    for (const f of fichas) {
      expect(f.modulo).toBe('cuidados');
      expect(f.categoria).toBe('Ostomías y traqueostomía');
      expect(f.fuente.trim()).not.toBe('');
      expect(f.cuerpo.map((s) => s.titulo)).toContain('Avisar si aparece');
    }
  });
});

describe('Ostomías y traqueostomía: contenido (AMBO-159)', () => {
  const fichas = (ostomias as unknown as PaqueteContenido).fichas;

  it('cubre ostomía intestinal, traqueostomía, urostomía y gastrostomía', () => {
    expect(fichas.map((f) => f.id)).toEqual(['ost-intestinal', 'ost-traqueostomia', 'ost-urostomia', 'ost-gastrostomia']);
  });

  it('la traqueostomía pide material de emergencia a mano y tiene aviso crítico', () => {
    const tqt = fichas.find((f) => f.id === 'ost-traqueostomia')!;
    expect(tqt.avisos.some((a) => a.nivel === 'critico')).toBe(true);
    expect(JSON.stringify(tqt)).toContain('cánula de repuesto');
  });
});

describe('Tipos de apósito (AMBO-164)', () => {
  const d = apositos as unknown as PaqueteApositos;
  const curaciones = (bandejas as unknown as { bandejas: { id: string; elementos: { id: string }[] }[] }).bandejas.find((b) => b.id === d.bandeja);

  it('cada apósito tiene id único, para qué sirve y qué tener en cuenta', () => {
    expect(d.apositos.length).toBeGreaterThanOrEqual(6);
    expect(new Set(d.apositos.map((a) => a.id)).size).toBe(d.apositos.length);
    for (const a of d.apositos) {
      expect(a.sirvePara.length).toBeGreaterThan(0);
      expect(a.cuidado.length).toBeGreaterThan(0);
    }
  });

  it('enlaza a un elemento que existe en la bandeja de curaciones', () => {
    expect(d.bandeja).toBe('curaciones');
    expect(curaciones?.elementos.map((e) => e.id)).toContain(d.elementoBandeja);
  });

  it('cita la fuente, el autor es el equipo, queda sin revisar y no trae marcas', () => {
    expect(d.fuente).toContain('WUWHS');
    expect(d.autor).toBe('Equipo Ambo');
    expect(d.revisor).toBeNull();
    expect(JSON.stringify(d)).not.toMatch(/®|™/);
  });
});

describe('Heridas: contenido (AMBO-165)', () => {
  const fichas = (heridas as unknown as PaqueteContenido).fichas;

  it('cubre tipos, cicatrización, lecho, infección, prevención y herida quirúrgica', () => {
    expect(fichas.map((f) => f.id)).toEqual(['her-tipos', 'her-cicatrizacion', 'her-lecho', 'her-infeccion', 'her-prevencion-lpp', 'her-quirurgica']);
    for (const f of fichas) {
      expect(f.modulo).toBe('cuidados');
      expect(f.categoria).toBe('Heridas');
      expect(f.fuente).toContain('EPUAP');
      expect(f.revisor).toBeNull();
    }
  });

  it('infección y herida quirúrgica dicen cuándo avisar', () => {
    for (const id of ['her-infeccion', 'her-quirurgica']) {
      expect(fichas.find((f) => f.id === id)!.cuerpo.map((s) => s.titulo)).toContain('Avisar si aparece');
    }
  });
});

describe('Enlaces internos de las fichas', () => {
  const idsChecklists = (checklists as unknown as PaqueteChecklists).checklists.map((l) => l.id);
  const idsBandejas = (bandejas as unknown as PaqueteBandejas).bandejas.map((b) => b.id);
  const rutasFijas = routes.map((r) => '/' + r.path).filter((r) => !r.includes(':'));

  function existe(ruta: string): boolean {
    const [, tipo, a, b] = ruta.split('/');
    if (tipo === 'checklist') return idsChecklists.includes(a);
    if (tipo === 'bandeja') return idsBandejas.includes(a);
    if (tipo === 'ficha') return !!PAQUETES[a]?.fichas.some((f) => f.id === b);
    if (tipo === 'tabla') return (tablas as unknown as PaqueteTablas).tablas.some((t) => t.id === a);
    if (tipo === 'escala') return (escalas as unknown as PaqueteEscalas).escalas.some((e) => e.id === a);
    if (tipo === 'pae' && a === 'desde-caso') return !!PAQUETES['casos']?.fichas.some((f) => f.id === b);
    return rutasFijas.includes(ruta);
  }

  const enlaces = [
    ...Object.values(PAQUETES).flatMap((p) =>
      p.fichas.flatMap((f) => f.cuerpo.flatMap((s) => (s.irA ?? []).map((e) => ({ ficha: f.id, ruta: e.ruta })))),
    ),
    ...(checklists as unknown as PaqueteChecklists).checklists.flatMap((l) => (l.irA ?? []).map((e) => ({ ficha: l.id, ruta: e.ruta }))),
  ];

  it('hay enlaces y todos llevan a una pantalla que existe', () => {
    expect(enlaces.length).toBeGreaterThanOrEqual(6);
    expect(enlaces.filter((e) => !existe(e.ruta))).toEqual([]);
  });

  it('el texto no manda a buscar a mano lo que ya tiene enlace ("ver ..." entre paréntesis)', () => {
    const conVer = Object.values(PAQUETES).flatMap((p) =>
      p.fichas.flatMap((f) => f.cuerpo.flatMap((s) => s.puntos.filter((x) => /\(ver /i.test(x)).map(() => f.id))),
    );
    expect(conVer).toEqual([]);
  });
});

describe('Patologías (AMBO-180)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;

  it('cada ficha está en uno de los 8 servicios del filtro', () => {
    expect(fichas.filter((f) => !SERVICIOS_PATOLOGIAS.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Patologías: clínica médica parte 1 (AMBO-183)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-hta', 'pat-diabetes', 'pat-ic', 'pat-epoc', 'pat-asma', 'pat-neumonia', 'pat-sca'];

  it('trae HTA, diabetes, insuficiencia cardíaca, EPOC, asma, neumonía y SCA en Clínica médica', () => {
    for (const id of ids) {
      const f = fichas.find((x) => x.id === id);
      expect(f, id).toBeDefined();
      expect(f!.categoria).toBe('Clínica médica');
    }
  });

  it('cada una dice qué es, cómo se presenta, los cuidados y cuándo avisar; con fuente y sin revisar', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(f.fuente.trim()).not.toBe('');
      expect(f.revisor).toBeNull();
    }
  });

  it('el SCA tiene aviso crítico', () => {
    expect(fichas.find((f) => f.id === 'pat-sca')!.avisos.some((a) => a.nivel === 'critico')).toBe(true);
  });
});

describe('Patologías: clínica médica parte 2 (AMBO-184)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-acv', 'pat-tvp-tep', 'pat-ir', 'pat-cirrosis', 'pat-hda', 'pat-sepsis', 'pat-pie-diabetico'];

  it('trae ACV, TVP/TEP, insuficiencia renal, cirrosis, hemorragia digestiva, sepsis y pie diabético', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Clínica médica');
  });

  it('cada una tiene las cuatro secciones y fuente', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(f.fuente.trim()).not.toBe('');
    }
  });

  it('ACV, TEP, hemorragia digestiva y sepsis tienen aviso crítico', () => {
    for (const id of ['pat-acv', 'pat-tvp-tep', 'pat-hda', 'pat-sepsis']) {
      expect(fichas.find((f) => f.id === id)!.avisos.some((a) => a.nivel === 'critico'), id).toBe(true);
    }
  });
});

describe('Patologías: infectología (AMBO-185)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-dengue', 'pat-tbc', 'pat-vih', 'pat-sifilis', 'pat-chagas', 'pat-hepatitis', 'pat-influenza', 'pat-covid'];
  const infecto = () => fichas.filter((x) => ids.includes(x.id));

  it('trae dengue, TBC, VIH, sífilis, Chagas, hepatitis, influenza y COVID-19 en Infectología', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Infectología');
  });

  it('cada una tiene las cuatro secciones y recuerda la notificación obligatoria', () => {
    for (const f of infecto()) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(JSON.stringify(f), f.id).toContain('notificación obligatoria');
    }
  });

  it('dice qué precauciones o aislamiento lleva cada una', () => {
    for (const f of infecto()) expect(JSON.stringify(f), f.id).toMatch(/precauciones|aislamiento|mosquitero/i);
  });
});

describe('Patologías: pediatría (AMBO-186)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-bronquiolitis', 'pat-suh', 'pat-deshidratacion', 'pat-convulsion-febril', 'pat-quemaduras-ped', 'pat-intox-co'];

  it('trae bronquiolitis, SUH, deshidratación, convulsión febril, quemaduras e intoxicación por CO en Pediatría', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Pediatría');
  });

  it('cada una tiene las cuatro secciones y aclara que las cantidades se indican según el peso', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(f.avisos[0].texto).toContain('según el peso');
    }
  });

  it('el SUH recuerda la notificación obligatoria', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'pat-suh'))).toContain('notificación obligatoria');
  });
});

describe('Patologías: neonatología (AMBO-187)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-prematurez', 'pat-sdr', 'pat-ictericia-neonatal', 'pat-sepsis-neonatal', 'pat-hipoglucemia-neonatal'];

  it('trae prematurez, SDR, ictericia, sepsis e hipoglucemia en Neonatología', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Neonatología');
  });

  it('cada una tiene las cuatro secciones y aclara que las cantidades se indican según el peso', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(f.avisos[0].texto).toContain('según el peso');
    }
  });
});

describe('Patologías: obstetricia (AMBO-188)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-preeclampsia', 'pat-hellp', 'pat-hpp', 'pat-dbt-gestacional'];

  it('trae preeclampsia y eclampsia, HELLP, hemorragia posparto y diabetes gestacional en Obstetricia', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Obstetricia');
  });

  it('cada una tiene las cuatro secciones', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
    }
  });

  it('eclampsia, HELLP y hemorragia posparto tienen aviso crítico', () => {
    for (const id of ['pat-preeclampsia', 'pat-hellp', 'pat-hpp']) {
      expect(fichas.find((f) => f.id === id)!.avisos.some((a) => a.nivel === 'critico'), id).toBe(true);
    }
  });
});

describe('Patologías: cirugía y trauma (AMBO-189)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-abdomen-agudo', 'pat-posoperatorio', 'pat-fx-cadera', 'pat-politrauma', 'pat-tec', 'pat-quemados'];

  it('trae abdomen agudo, posoperatorio, fractura de cadera, politrauma, TEC y quemados en Cirugía y trauma', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Cirugía y trauma');
  });

  it('cada una tiene las cuatro secciones', () => {
    for (const f of fichas.filter((x) => ids.includes(x.id))) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
    }
  });

  it('politrauma y TEC tienen aviso crítico y el politrauma sigue el ABCDE', () => {
    for (const id of ['pat-politrauma', 'pat-tec']) {
      expect(fichas.find((f) => f.id === id)!.avisos.some((a) => a.nivel === 'critico'), id).toBe(true);
    }
    expect(JSON.stringify(fichas.find((f) => f.id === 'pat-politrauma'))).toContain('ABCDE');
  });
});

describe('Patologías: salud mental (AMBO-190)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-ansiedad', 'pat-abstinencia-oh', 'pat-delirium', 'pat-consumo-problematico'];
  const salud = () => fichas.filter((x) => ids.includes(x.id));

  it('trae ansiedad, abstinencia alcohólica, delirium y consumo problemático en Salud mental', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Salud mental');
  });

  it('cada una tiene las cuatro secciones, cita la Ley 26.657 y recuerda el trato digno', () => {
    for (const f of salud()) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cómo se presenta', 'Cuidados de enfermería', 'Avisar si aparece']);
      expect(f.fuente).toContain('26.657');
      expect(f.avisos[0].texto).toContain('trato digno');
    }
  });
});

describe('Patologías: oncología y paliativos (AMBO-191)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const ids = ['pat-neutropenia-febril', 'pat-citostaticos', 'pat-paliativos-sintomas'];

  it('trae neutropenia febril, citostáticos y control de síntomas en Oncología y paliativos', () => {
    for (const id of ids) expect(fichas.find((x) => x.id === id)?.categoria, id).toBe('Oncología y paliativos');
  });

  it('neutropenia febril y citostáticos (extravasación) tienen aviso crítico', () => {
    for (const id of ['pat-neutropenia-febril', 'pat-citostaticos']) {
      expect(fichas.find((f) => f.id === id)!.avisos.some((a) => a.nivel === 'critico'), id).toBe(true);
    }
  });

  it('ahora los 8 servicios tienen fichas', () => {
    for (const s of SERVICIOS_PATOLOGIAS) expect(fichas.some((f) => f.categoria === s), s).toBe(true);
  });
});

describe('Cuidados por sistema (AMBO-196)', () => {
  const fichas = (cuidadosSistema as unknown as PaqueteContenido).fichas;

  it('es un paquete del módulo Cuidados y cada ficha está en uno de los 6 sistemas', () => {
    expect((cuidadosSistema as unknown as PaqueteContenido).modulo).toBe('cuidados');
    expect(fichas.filter((f) => !SISTEMAS_CUIDADOS.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Cuidados por sistema: contenido (AMBO-197)', () => {
  const fichas = (cuidadosSistema as unknown as PaqueteContenido).fichas;

  it('los 6 sistemas tienen al menos una ficha', () => {
    for (const s of SISTEMAS_CUIDADOS) expect(fichas.some((f) => f.categoria === s), s).toBe(true);
  });

  it('cada ficha termina con "Avisar si aparece" y enlaza a otras pantallas', () => {
    for (const f of fichas) {
      expect(f.cuerpo[f.cuerpo.length - 1].titulo, f.id).toBe('Avisar si aparece');
      expect(f.cuerpo.some((s) => (s.irA ?? []).length > 0), f.id).toBe(true);
    }
  });
});

describe('Dietas (AMBO-199)', () => {
  it('cada ficha está en uno de los 3 grupos del filtro', () => {
    const fichas = (dietas as unknown as PaqueteContenido).fichas;
    expect(fichas.filter((f) => !GRUPOS_DIETAS.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Dietas por consistencia (AMBO-200)', () => {
  const fichas = (dietas as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Por consistencia');

  it('trae ayuno, hídrica, líquida, textura modificada, blanda, liviana y general', () => {
    expect(fichas.map((f) => f.id)).toEqual(['die-npo', 'die-hidrica', 'die-liquida', 'die-textura-modificada', 'die-blanda', 'die-liviana', 'die-general']);
  });

  it('cada una dice qué es, cuándo se indica, qué incluye y los cuidados de enfermería', () => {
    for (const f of fichas) {
      expect(f.cuerpo.map((s) => s.titulo)).toEqual(['Qué es', 'Cuándo se indica', 'Qué incluye y qué no', 'Cuidados de enfermería']);
    }
  });
});

describe('Dietas por composición (AMBO-201)', () => {
  const fichas = (dietas as unknown as PaqueteContenido).fichas.filter((f) => f.categoria === 'Por composición');

  it('trae hiposódica, hipograsa, diabetes, renal, sin TACC, hiperproteica, baja en fibra y rica en fibra', () => {
    expect(fichas.map((f) => f.id)).toEqual(['die-hiposodica', 'die-hipograsa', 'die-diabetes', 'die-renal', 'die-sin-tacc', 'die-hiperproteica', 'die-baja-fibra', 'die-rica-fibra']);
  });

  it('no indica gramos ni calorías', () => {
    for (const f of fichas) expect(JSON.stringify(f), f.id).not.toMatch(/\d+\s*(g|gr|gramos|kcal|calorías|mg)\b/i);
  });

  it('sin TACC cita la Ley 26.588', () => {
    expect(fichas.find((f) => f.id === 'die-sin-tacc')!.fuente).toContain('26.588');
  });
});

describe('Dietas: soporte nutricional (AMBO-202)', () => {
  const todas = (dietas as unknown as PaqueteContenido).fichas;
  const fichas = todas.filter((f) => f.categoria === 'Soporte nutricional');

  it('trae nutrición enteral, parenteral y síndrome de realimentación', () => {
    expect(fichas.map((f) => f.id)).toEqual(['die-enteral', 'die-parenteral', 'die-realimentacion']);
  });

  it('la parenteral tiene aviso crítico y no indica volúmenes ni velocidades', () => {
    const np = fichas.find((f) => f.id === 'die-parenteral')!;
    expect(np.avisos.some((a) => a.nivel === 'critico')).toBe(true);
    for (const f of fichas) expect(JSON.stringify(f), f.id).not.toMatch(/\d+\s*(ml|mL|cc|ml\/h|gotas)/);
  });

  it('los 3 grupos de dietas tienen fichas', () => {
    for (const g of GRUPOS_DIETAS) expect(todas.some((f) => f.categoria === g), g).toBe(true);
  });
});

describe('Movilización (AMBO-204)', () => {
  it('cada ficha está en uno de los 4 grupos del filtro', () => {
    const fichas = (movilizacion as unknown as PaqueteContenido).fichas;
    expect(fichas.filter((f) => !GRUPOS_MOVILIZACION.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Movilización: contenido (AMBO-206)', () => {
  const fichas = (movilizacion as unknown as PaqueteContenido).fichas;

  it('los 4 grupos tienen fichas', () => {
    for (const g of GRUPOS_MOVILIZACION) expect(fichas.some((f) => f.categoria === g), g).toBe(true);
  });

  it('trae las seis posiciones básicas', () => {
    expect(fichas.filter((f) => f.categoria === 'Posiciones').map((f) => f.id)).toEqual(['mov-supino', 'mov-lateral', 'mov-prono', 'mov-fowler', 'mov-trendelenburg', 'mov-sims']);
  });

  it('incluye el autocuidado del enfermero', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'mov-mecanica-corporal'))).toContain('Autocuidado');
  });
});

describe('Post mortem: contenido (AMBO-214)', () => {
  const fichas = (postMortem as unknown as PaqueteContenido).fichas;

  it('trae cuidados del cuerpo, acompañamiento a la familia y circuito institucional', () => {
    expect(fichas.map((f) => f.id)).toEqual(['pm-cuidados-cuerpo', 'pm-familia', 'pm-circuito']);
  });

  it('recuerda la intervención judicial y la donación de órganos', () => {
    const texto = JSON.stringify(fichas);
    expect(texto).toContain('intervención judicial');
    expect(texto).toContain('INCUCAI');
    expect(fichas.find((f) => f.id === 'pm-circuito')!.fuente).toContain('27.447');
  });
});

describe('Recepción del recién nacido (AMBO-216)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'recepcion-rn')!;

  it('es un paso a paso con enlace a la escala de Apgar', () => {
    expect(lista).toBeDefined();
    expect(lista.pasoAPaso).toBe(true);
    expect((lista.irA ?? []).map((e) => e.ruta)).toContain('/escala/apgar');
  });

  it('tiene Apgar al minuto y a los 5 minutos, y ningún paso empieza con un número', () => {
    const items = lista.secciones.flatMap((s) => s.items);
    expect(items.map((i) => i.id)).toEqual(expect.arrayContaining(['rn-apgar-1', 'rn-apgar-5']));
    for (const i of items) expect(i.texto, i.id).not.toMatch(/^\d/);
  });
});

describe('Neonatología: contenido (AMBO-218)', () => {
  const fichas = (neonatologia as unknown as PaqueteContenido).fichas;

  it('trae recepción, mediciones, termorregulación, piel a piel y lactancia, y signos de alarma', () => {
    expect(fichas.map((f) => f.id)).toEqual(['neo-recepcion', 'neo-mediciones', 'neo-termorregulacion', 'neo-piel-lactancia', 'neo-alarma']);
  });

  it('la recepción enlaza a la lista paso a paso y a la escala de Apgar', () => {
    const rutas = fichas.find((f) => f.id === 'neo-recepcion')!.cuerpo.flatMap((s) => (s.irA ?? []).map((e) => e.ruta));
    expect(rutas).toEqual(expect.arrayContaining(['/checklist/recepcion-rn', '/escala/apgar']));
  });

  it('las mediciones no traen tablas de valores de referencia (AMBO-217)', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'neo-mediciones'))).not.toMatch(/percentil|\d+\s*(g|cm|kg)\b/);
  });

  it('las mediciones enlazan a las curvas oficiales: OMS, SAP e INTERGROWTH-21st (AMBO-217)', () => {
    const f = fichas.find((x) => x.id === 'neo-mediciones')!;
    const urls = (f.enlaces ?? []).map((e) => e.url);
    expect(urls).toContain('https://www.who.int/tools/child-growth-standards');
    expect(urls.some((u) => u.includes('sap.org.ar'))).toBe(true);
    expect(urls.some((u) => u.includes('S0140-6736(14)60932-6'))).toBe(true);
    for (const u of urls) expect(u.startsWith('https://'), u).toBe(true);
    expect(f.cuerpo.map((c) => c.titulo)).toContain('Dónde ver los valores');
  });
});

describe('Cirugía segura (AMBO-220)', () => {
  const lista = (checklists as unknown as PaqueteChecklists).checklists.find((l) => l.id === 'cirugia-segura')!;

  it('tiene las tres fases de la OMS y se controla por fases', () => {
    expect(lista.porFases).toBe(true);
    expect(lista.secciones.map((s) => s.titulo.split(':')[0])).toEqual(['Entrada', 'Pausa quirúrgica', 'Salida']);
    expect(lista.fuente).toContain('OMS');
  });
});

describe('Cuidados pre y posquirúrgicos (AMBO-221)', () => {
  const fichas = (quirofano as unknown as PaqueteContenido).fichas;

  it('trae preparación, recuperación y sala', () => {
    expect(fichas.map((f) => f.id)).toEqual(['qx-preparacion', 'qx-recuperacion', 'qx-sala']);
  });

  it('la preparación enlaza a la lista de cirugía segura y la sala a los cuidados ya cargados', () => {
    const rutas = (id: string) => fichas.find((f) => f.id === id)!.cuerpo.flatMap((s) => (s.irA ?? []).map((e) => e.ruta));
    expect(rutas('qx-preparacion')).toContain('/checklist/cirugia-segura');
    expect(rutas('qx-sala')).toEqual(expect.arrayContaining(['/ficha/patologias/pat-posoperatorio', '/ficha/heridas/her-quirurgica']));
  });
});

describe('Aislamientos (AMBO-223)', () => {
  it('es del bloque Bioseguridad y cada ficha está en uno de los 3 grupos', () => {
    const p = aislamientos as unknown as PaqueteContenido;
    expect(p.modulo).toBe('bioseguridad');
    expect(p.fichas.filter((f) => !GRUPOS_AISLAMIENTOS.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Patologías: códigos CIE-11 (AMBO-182)', () => {
  const fichas = (patologias as unknown as PaqueteContenido).fichas;
  const sinCodigo = ['pat-posoperatorio', 'pat-politrauma', 'pat-citostaticos', 'pat-paliativos-sintomas'];

  it('cada patología tiene su código, salvo las fichas que no son una enfermedad puntual', () => {
    expect(fichas.filter((f) => !f.cie11?.length).map((f) => f.id).sort()).toEqual([...sinCodigo].sort());
  });

  it('trae los códigos verificados de ejemplo sin modificarlos', () => {
    const codigos = (id: string) => (fichas.find((f) => f.id === id)!.cie11 ?? []).map((c) => c.codigo);
    expect(codigos('pat-hta')).toEqual(['BA00']);
    expect(codigos('pat-sepsis')).toEqual(['1G40', '1G41']);
    expect(codigos('pat-covid')).toEqual(['RA01']);
    expect(codigos('pat-chagas')).toEqual(['1F53']);
    expect(codigos('pat-convulsion-febril')).toEqual(['8A63.0']);
  });
});

describe('Aislamientos: contenido (AMBO-226)', () => {
  const fichas = (aislamientos as unknown as PaqueteContenido).fichas;

  it('los tres grupos tienen fichas', () => {
    for (const g of GRUPOS_AISLAMIENTOS) expect(fichas.filter((f) => f.categoria === g).length, g).toBeGreaterThan(0);
  });

  it('trae las precauciones estándar y los aislamientos de contacto, gotas, aéreo y protector', () => {
    expect(fichas.map((f) => f.id)).toEqual(expect.arrayContaining(['ais-estandar', 'ais-contacto', 'ais-gotas', 'ais-aereo', 'ais-protector']));
  });

  it('C. difficile aclara que el alcohol en gel no alcanza', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'ais-c-difficile'))).toContain('agua y jabón');
  });

  it('cita la guía de aislamiento del CDC', () => {
    for (const f of fichas) expect(f.fuente, f.id).toContain('Guideline for Isolation Precautions');
  });
});

describe('Cortopunzante: contenido (AMBO-229)', () => {
  const fichas = (cortopunzante as unknown as PaqueteContenido).fichas;

  it('trae consulta urgente, ART, vacuna de hepatitis B y prevención', () => {
    expect(fichas.map((f) => f.id)).toEqual(['cp-consulta', 'cp-art', 'cp-hepatitis-b', 'cp-prevencion']);
  });

  it('indica las fuentes y no trae dosis', () => {
    for (const f of fichas) {
      expect(f.fuente.length, f.id).toBeGreaterThan(30);
      expect(JSON.stringify(f), f.id).not.toMatch(/\d+\s*(mg|ml|mL|UI|comprimidos)\b/);
    }
    expect(fichas.find((f) => f.id === 'cp-art')!.fuente).toContain('24.557');
  });
});

describe('Residuos patogénicos (AMBO-231)', () => {
  it('es del bloque Bioseguridad y cada ficha está en uno de sus grupos', () => {
    const p = residuos as unknown as PaqueteContenido;
    expect(p.modulo).toBe('bioseguridad');
    expect(p.fichas.filter((f) => !GRUPOS_RESIDUOS.includes(f.categoria ?? ''))).toEqual([]);
  });
});

describe('Residuos patogénicos: contenido (AMBO-232)', () => {
  const fichas = (residuos as unknown as PaqueteContenido).fichas;

  it('los dos grupos tienen fichas', () => {
    for (const g of GRUPOS_RESIDUOS) expect(fichas.filter((f) => f.categoria === g).length, g).toBeGreaterThan(0);
  });

  it('cita la Ley 154 de la Ciudad y la Ley 11.347 de la Provincia', () => {
    expect(fichas.find((f) => f.id === 'res-caba')!.fuente).toContain('Ley 154');
    expect(fichas.find((f) => f.id === 'res-pba')!.fuente).toContain('Ley 11.347');
    for (const f of fichas) expect(f.fuente.length, f.id).toBeGreaterThan(20);
  });

  it('los cortopunzantes van al descartador, no a la bolsa', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'res-cortopunzantes'))).toContain('Descartador');
  });
});

describe('Vacunas: fichas (AMBO-236)', () => {
  const fichas = (vacunas as unknown as PaqueteContenido).fichas;

  it('los dos grupos tienen fichas y cada vacuna dice su vía', () => {
    for (const g of GRUPOS_VACUNAS) expect(fichas.filter((f) => f.categoria === g).length, g).toBeGreaterThan(0);
    for (const f of fichas.filter((x) => x.categoria === 'Vacunas')) expect(f.cuerpo.map((c) => c.titulo), f.id).toContain('Vía');
  });

  it('trae cadena de frío, técnica y las vacunas del calendario cargado', () => {
    expect(fichas.map((f) => f.id)).toEqual(expect.arrayContaining(['vac-cadena-frio', 'vac-tecnica', 'vac-bcg', 'vac-hepatitis-b', 'vac-triple-viral', 'vac-dtpa', 'vac-doble-bacteriana', 'vac-antigripal', 'vac-vsr']));
  });

  it('no trae volúmenes, cantidades ni medidas de aguja', () => {
    for (const f of fichas) expect(JSON.stringify(f), f.id).not.toMatch(/\d+[.,]?\d*\s*(ml|mL|mg|UI)\b|\d+G\b|\d+\s*”/);
  });
});

describe('Legislación: ficha de ley (AMBO-238/239)', () => {
  const fichas = (legislacion as unknown as PaqueteContenido).fichas;

  it('cada ley está en una jurisdicción del filtro', () => {
    expect(fichas.filter((f) => !JURISDICCIONES.includes(f.categoria ?? ''))).toEqual([]);
  });

  it('cada ley tiene resumen propio, qué significa en la práctica y enlace al texto oficial', () => {
    for (const f of fichas) {
      const secciones = f.cuerpo.map((c) => c.titulo);
      for (const s of SECCIONES_LEY) expect(secciones, f.id).toContain(s);
      expect(f.enlaces?.length, f.id).toBeGreaterThan(0);
      for (const e of f.enlaces ?? []) expect(SITIOS_OFICIALES.some((sitio) => e.url.startsWith(sitio)), `${f.id}: ${e.url}`).toBe(true);
    }
  });
});

describe('Legislación: ejercicio profesional (AMBO-240)', () => {
  const fichas = (legislacion as unknown as PaqueteContenido).fichas;

  it('trae la ley nacional 24.004 y las de la Ciudad (298) y la Provincia (12.245)', () => {
    const fuentes = (id: string) => fichas.find((f) => f.id === id)?.fuente ?? '';
    expect(fuentes('leg-24004')).toContain('24.004');
    expect(fuentes('leg-caba-298')).toContain('Ley 298');
    expect(fuentes('leg-pba-12245')).toContain('12.245');
  });

  it('cada jurisdicción tiene al menos una ley de ejercicio', () => {
    for (const j of ['Nacional', 'Ciudad de Buenos Aires', 'Provincia de Buenos Aires']) expect(fichas.some((f) => f.categoria === j), j).toBe(true);
  });
});

describe('Legislación: derechos del paciente y datos (AMBO-241)', () => {
  const fichas = (legislacion as unknown as PaqueteContenido).fichas;

  it('trae derechos del paciente (26.529) y datos personales (25.326), y la Ley Básica de Salud de la Ciudad', () => {
    expect(fichas.find((f) => f.id === 'leg-26529')!.fuente).toContain('26.742');
    expect(fichas.find((f) => f.id === 'leg-25326')!.fuente).toContain('25.326');
    expect(fichas.find((f) => f.id === 'leg-caba-153')!.fuente).toContain('Ley 153');
  });

  it('la ficha de datos personales recuerda que Ambo no guarda datos de pacientes', () => {
    expect(JSON.stringify(fichas.find((f) => f.id === 'leg-25326'))).toContain('Ambo no guarda datos de pacientes');
  });
});

describe('Legislación: otras leyes (AMBO-242)', () => {
  const fichas = (legislacion as unknown as PaqueteContenido).fichas;

  it('trae las leyes de la tarjeta, cada una con su enlace oficial', () => {
    for (const n of ['26.657', '25.929', '26.061', '26.743', '17.132', '19.587', '24.557', '22.990', 'Ley 154', '11.347']) {
      const ficha = fichas.find((f) => f.fuente.includes(n));
      expect(ficha, n).toBeDefined();
      expect(ficha!.enlaces?.length, n).toBeGreaterThan(0);
    }
  });
});

describe('Legislación: código de ética del CIE (AMBO-243)', () => {
  it('tiene la ficha internacional con enlace al sitio del CIE', () => {
    const ficha = (legislacion as unknown as PaqueteContenido).fichas.find((f) => f.id === 'leg-cie-etica');
    expect(ficha?.categoria).toBe('Internacional');
    expect(ficha?.enlaces?.[0].url.startsWith('https://www.icn.ch/')).toBe(true);
  });
});

describe('Legislación: enlaces y fechas revisados (AMBO-244)', () => {
  it('cada ley tiene fecha de revisión válida y al menos un enlace oficial', () => {
    for (const f of (legislacion as unknown as PaqueteContenido).fichas) {
      expect(f.fecha, f.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(f.fecha)), f.id).toBe(false);
      expect(f.enlaces?.length ?? 0, f.id).toBeGreaterThan(0);
    }
  });
});

describe('Guía de prácticas: módulo (AMBO-297)', () => {
  const fichas = (practicas as unknown as PaqueteContenido).fichas;

  it('cada ficha es de un servicio del filtro y tiene qué repasar, qué llevar y procedimientos frecuentes', () => {
    expect(fichas.length).toBeGreaterThan(0);
    for (const f of fichas) {
      expect(SERVICIOS_PRACTICA, f.id).toContain(f.categoria);
      const secciones = f.cuerpo.map((c) => c.titulo);
      for (const s of SECCIONES_PRACTICA) expect(secciones, f.id).toContain(s);
    }
  });

  it('los procedimientos frecuentes enlazan a los módulos de la app', () => {
    for (const f of fichas) {
      const procedimientos = f.cuerpo.find((c) => c.titulo === 'Procedimientos frecuentes');
      expect(procedimientos?.irA?.length ?? 0, f.id).toBeGreaterThan(0);
    }
  });
});

describe('Guía de prácticas: servicios 1 a 5 (AMBO-298)', () => {
  const fichas = (practicas as unknown as PaqueteContenido).fichas;

  it('trae clínica médica, cirugía, pediatría, neonatología y maternidad', () => {
    for (const s of ['Clínica médica', 'Cirugía', 'Pediatría', 'Neonatología', 'Maternidad']) {
      expect(fichas.some((f) => f.categoria === s), s).toBe(true);
    }
  });

  it('sin dosis', () => {
    expect(JSON.stringify(fichas)).not.toMatch(/\b\d+([.,]\d+)?\s*(mg|mcg|ml|ui|g)\b/i);
  });
});

describe('Guía de prácticas: servicios 6 a 10 (AMBO-299)', () => {
  const fichas = (practicas as unknown as PaqueteContenido).fichas;

  it('cada servicio del filtro tiene su ficha', () => {
    for (const s of SERVICIOS_PRACTICA) expect(fichas.some((f) => f.categoria === s), s).toBe(true);
  });
});

describe('Casos ficticios: módulo (AMBO-304)', () => {
  const fichas = (casos as unknown as PaqueteContenido).fichas;

  it('cada caso es de un servicio del filtro, tiene todas las secciones en orden y avisa que es inventado', () => {
    expect(fichas.length).toBeGreaterThan(0);
    for (const f of fichas) {
      expect(SERVICIOS_CASOS, f.id).toContain(f.categoria);
      expect(f.cuerpo.map((c) => c.titulo), f.id).toEqual([...SECCIONES_CASO]);
      expect(f.avisos?.some((a) => a.texto === AVISO_CASO), f.id).toBe(true);
    }
  });

  it('sin dosis ni datos que identifiquen a una persona', () => {
    const texto = JSON.stringify(fichas);
    expect(texto).not.toMatch(/\b\d+([.,]\d+)?\s*(mg|mcg|ml|ui|g)\b/i);
    expect(texto).not.toMatch(/\b(DNI|historia clínica n|HC n|cama \d)/i);
  });
});

describe('Casos ficticios: parte 1 (AMBO-305)', () => {
  const fichas = (casos as unknown as PaqueteContenido).fichas;

  it('hay al menos 2 casos de clínica, cirugía, terapia intensiva y guardia', () => {
    for (const s of ['Clínica médica', 'Cirugía', 'Terapia intensiva', 'Guardia']) {
      expect(fichas.filter((f) => f.categoria === s).length, s).toBeGreaterThanOrEqual(2);
    }
  });

  it('ningún dato real: sin edades exactas ni nombres propios de personas', () => {
    const texto = JSON.stringify(fichas);
    expect(texto).not.toMatch(/\b\d+\s*años\b/i);
    expect(texto).not.toMatch(/\b(Sr\.|Sra\.|señor [A-Z]|señora [A-Z])/);
  });
});

describe('Casos ficticios: parte 2 (AMBO-306)', () => {
  const fichas = (casos as unknown as PaqueteContenido).fichas;

  it('hay al menos 2 casos de pediatría, neonatología, maternidad y salud mental', () => {
    for (const s of ['Pediatría', 'Neonatología', 'Maternidad', 'Salud mental']) {
      expect(fichas.filter((f) => f.categoria === s).length, s).toBeGreaterThanOrEqual(2);
    }
  });
});
