import { describe, it, expect } from 'vitest';
import {
  compararUbicacion,
  datosVacios,
  ordenarRegistro,
  pareceDocumento,
  pareceNombreCompleto,
  problemasDeFicha,
  problemasDeIdentificador,
  resumenEdadSexo,
  tiempoRelativo,
  vencida,
  problemasDeTarea,
  ordenarTareas,
  tareasDeGuardia,
  textoRecordatorio,
  FichaPaciente,
  armarPase,
  textoPase,
  filtrarGuardia,
  opcionesFiltroEscalas,
  problemasDeEtiqueta,
  SIN_FILTROS,
} from './paciente';

describe('Ficha del paciente: identificador mínimo (AMBO-247)', () => {
  it('acepta iniciales y alias cortos', () => {
    for (const id of ['J.P.', 'JP', 'Abuelo', 'Cama 12', 'M. G.']) expect(problemasDeIdentificador(id)).toEqual([]);
  });

  it('rechaza un DNI con o sin puntos', () => {
    expect(pareceDocumento('30.123.456')).toBe(true);
    expect(pareceDocumento('30123456')).toBe(true);
    expect(pareceDocumento('30 123 456')).toBe(true);
    expect(pareceDocumento('cama 12')).toBe(false);
    expect(problemasDeIdentificador('30123456').join(' ')).toContain('DNI');
  });

  it('rechaza un nombre completo', () => {
    expect(pareceNombreCompleto('Juan Pérez')).toBe(true);
    expect(pareceNombreCompleto('J. Pérez')).toBe(false);
    expect(problemasDeIdentificador('Ana Gómez').join(' ')).toContain('nombre completo');
  });

  it('pide el identificador y lo limita a 12 caracteres', () => {
    expect(problemasDeIdentificador('  ')[0]).toContain('Falta');
    expect(problemasDeIdentificador('abcdefghijklm').join(' ')).toContain('12');
  });

  it('pide sector y cama, y controla la edad', () => {
    const d = { ...datosVacios(), identificador: 'JP' };
    expect(problemasDeFicha(d)).toEqual(['Falta el sector.', 'Falta la cama.']);
    expect(problemasDeFicha({ ...d, sector: 'UTI', cama: '4', edad: -1 }).join(' ')).toContain('edad');
    expect(problemasDeFicha({ ...d, sector: 'UTI', cama: '4', edad: 70 })).toEqual([]);
  });

  it('no deja un documento escondido en las secciones (AMBO-248)', () => {
    const d = { ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' };
    d.secciones.notas = 'DNI 30.123.456';
    expect(problemasDeFicha(d)).toEqual(['En "Notas" hay un número que parece un documento: sacalo.']);
  });
});

describe('Ficha del paciente: utilidades', () => {
  it('resume edad y sexo en singular y plural', () => {
    expect(resumenEdadSexo({ edad: 1, unidadEdad: 'años', sexo: 'F' })).toBe('1 año · F');
    expect(resumenEdadSexo({ edad: 1, unidadEdad: 'meses', sexo: 'M' })).toBe('1 mes · M');
    expect(resumenEdadSexo({ edad: 3, unidadEdad: 'días', sexo: 'X' })).toBe('3 días · sexo sin dato');
    expect(resumenEdadSexo({ edad: null, unidadEdad: 'años', sexo: 'F' })).toBe('F');
  });

  it('ordena las notas por hora (AMBO-253)', () => {
    const notas = [
      { id: 'b', fecha: '2026-12-21T10:00:00.000Z', texto: 'b' },
      { id: 'a', fecha: '2026-12-21T08:00:00.000Z', texto: 'a' },
    ];
    expect(ordenarRegistro(notas).map((n) => n.id)).toEqual(['a', 'b']);
  });

  it('ordena por sector y cama con números naturales', () => {
    const lista = [
      { sector: 'UTI', cama: '10' },
      { sector: 'Clínica', cama: '3' },
      { sector: 'UTI', cama: '2' },
    ].sort(compararUbicacion);
    expect(lista.map((x) => `${x.sector} ${x.cama}`)).toEqual(['Clínica 3', 'UTI 2', 'UTI 10']);
  });
});

describe('Alta y borrado automático (AMBO-250 y 251)', () => {
  it('escribe tiempos relativos', () => {
    expect(tiempoRelativo(0)).toBe('+0 min');
    expect(tiempoRelativo(45)).toBe('+45 min');
    expect(tiempoRelativo(120)).toBe('+2 h');
    expect(tiempoRelativo(150)).toBe('+2 h 30 min');
  });

  it('vence solo si está archivada y pasó el plazo', () => {
    const f = { estado: 'archivada' as const, archivadaEl: '2026-12-01T00:00:00.000Z' };
    expect(vencida(f, 30, '2026-12-30T23:59:59.000Z')).toBe(false);
    expect(vencida(f, 30, '2026-12-31T00:00:00.000Z')).toBe(true);
    expect(vencida(f, null, '2030-01-01T00:00:00.000Z')).toBe(false);
    expect(vencida({ ...f, estado: 'activa' }, 1, '2030-01-01T00:00:00.000Z')).toBe(false);
    expect(vencida({ estado: 'archivada', archivadaEl: null }, 1, '2030-01-01T00:00:00.000Z')).toBe(false);
  });
});

describe('Tareas y recordatorios (AMBO-255 y 256)', () => {
  it('valida hora y texto', () => {
    expect(problemasDeTarea('08:30', 'Signos vitales')).toEqual([]);
    expect(problemasDeTarea('8:30', 'x').join(' ')).toContain('08:30');
    expect(problemasDeTarea('24:00', 'x').join(' ')).toContain('08:30');
    expect(problemasDeTarea('10:00', ' ').join(' ')).toContain('Escribí');
  });

  it('ordena por hora y junta las de toda la guardia', () => {
    const t = (id: string, hora: string, hecha = false) => ({ id, hora, texto: id, hecha });
    expect(ordenarTareas([t('b', '10:00'), t('a', '08:00'), t('c', '08:00', true)]).map((x) => x.id)).toEqual(['a', 'c', 'b']);
    const ficha = (identificador: string, tareas: ReturnType<typeof t>[]) =>
      ({ ...datosVacios(), identificador, sector: 'UTI', cama: '1', estado: 'activa', registro: [], tareas }) as FichaPaciente;
    const lista = tareasDeGuardia([
      { id: '1', datos: ficha('JP', [t('x', '12:00')]) },
      { id: '2', datos: ficha('AG', [t('y', '06:00')]) },
    ]);
    expect(lista.map((x) => `${x.tarea.hora} ${x.identificador}`)).toEqual(['06:00 AG', '12:00 JP']);
  });

  it('el recordatorio solo cuenta tareas, sin datos del paciente', () => {
    expect(textoRecordatorio(0)).toBeNull();
    expect(textoRecordatorio(1)).toBe('Tenés 1 tarea pendiente');
    expect(textoRecordatorio(2)).toBe('Tenés 2 tareas pendientes');
  });
});

describe('Pase ISBAR (AMBO-257 y 258)', () => {
  function ficha(): FichaPaciente {
    const f: FichaPaciente = {
      ...datosVacios(),
      identificador: 'JP',
      edad: 70,
      sexo: 'M',
      sector: 'UTI',
      cama: '4',
      estado: 'activa',
      registro: [
        { id: '2', fecha: '2026-12-21T12:00:00', texto: 'Refiere dolor leve' },
        { id: '1', fecha: '2026-12-21T08:00:00', texto: 'Ingresa al servicio' },
      ],
      escalas: [
        { id: 'e1', fecha: '2026-12-21T08:00:00', escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 14, maximo: 15, interpretacion: 'Leve' },
        { id: 'e2', fecha: '2026-12-21T11:00:00', escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 15, maximo: 15, interpretacion: 'Leve' },
      ],
      balances: [{ id: 'b1', fecha: '2026-12-21T13:00:00', ingresos: 2000, egresos: 1500, texto: '+500 ml' }],
      tareas: [
        { id: 't1', hora: '14:00', texto: 'Signos vitales', hecha: false },
        { id: 't2', hora: '10:00', texto: 'Curación', hecha: true },
      ],
    };
    f.secciones.antecedentes = 'HTA';
    f.secciones.indicaciones = 'Reposo';
    return f;
  }

  const lineas = (p: ReturnType<typeof armarPase>, letra: string) => p.secciones.find((s) => s.letra === letra)!.lineas;

  it('toma los datos de la ficha y las notas', () => {
    const p = armarPase(ficha(), 1);
    expect(p.secciones.map((s) => s.letra)).toEqual(['I', 'S', 'B', 'A', 'R']);
    expect(lineas(p, 'S')).toEqual(['12:00 Refiere dolor leve']);
    expect(lineas(p, 'B')).toEqual(['Antecedentes: HTA', 'Alergias: sin dato']);
    expect(lineas(p, 'A')).toEqual(['Glasgow: 15 de 15 (Leve)', 'Balance: +500 ml', '08:00 Ingresa al servicio']);
    expect(lineas(p, 'R')).toEqual(['Indicaciones: Reposo', 'Pendiente 14:00: Signos vitales']);
  });

  it('por defecto quita el identificador', () => {
    const anonimo = textoPase([armarPase(ficha(), 1)]);
    expect(anonimo).toContain('Paciente 1 · 70 años · M');
    expect(anonimo).not.toContain('JP');
    expect(textoPase([armarPase(ficha(), 1, true)])).toContain('JP · 70 años · M');
  });

  it('el texto tiene título y todas las secciones', () => {
    const t = textoPase([armarPase(ficha(), 1)]);
    expect(t.startsWith('Pase de guardia (ISBAR)')).toBe(true);
    for (const titulo of ['I · Identificación', 'S · Situación', 'B · Antecedentes', 'A · Evaluación', 'R · Recomendación']) {
      expect(t).toContain(titulo);
    }
  });
});

describe('Prioridad, etiquetas y filtros (AMBO-260 a 262)', () => {
  const ficha = (id: string, cambios: Partial<FichaPaciente>) => ({
    id,
    datos: { ...datosVacios(), identificador: id, sector: 'UTI', cama: id, estado: 'activa', registro: [], ...cambios } as FichaPaciente,
  });
  const glasgow = (fecha: string, interpretacion: string) => ({
    id: fecha,
    fecha,
    escalaId: 'glasgow',
    titulo: 'Glasgow (O4 V5 M6)',
    puntaje: 15,
    maximo: 15,
    interpretacion,
  });
  const fichas = [
    ficha('A', { prioridad: 'alta', etiquetas: ['Aislamiento'], escalas: [glasgow('2026-12-21T08:00', 'Grave'), glasgow('2026-12-21T12:00', 'Leve')] }),
    ficha('B', { prioridad: 'baja', escalas: [glasgow('2026-12-21T09:00', 'Grave')] }),
    ficha('C', {}),
  ];
  const ids = (f: typeof fichas) => f.map((x) => x.id);

  it('filtra por prioridad manual, incluida "sin prioridad"', () => {
    expect(ids(filtrarGuardia(fichas, { ...SIN_FILTROS, prioridad: 'alta' }))).toEqual(['A']);
    expect(ids(filtrarGuardia(fichas, { ...SIN_FILTROS, prioridad: 'sin' }))).toEqual(['C']);
    expect(ids(filtrarGuardia(fichas, SIN_FILTROS))).toEqual(['A', 'B', 'C']);
  });

  it('filtra por etiqueta', () => {
    expect(ids(filtrarGuardia(fichas, { ...SIN_FILTROS, etiqueta: 'Aislamiento' }))).toEqual(['A']);
  });

  it('filtra por la categoría de la escala en su última aplicación', () => {
    expect(ids(filtrarGuardia(fichas, { ...SIN_FILTROS, escalaId: 'glasgow' }))).toEqual(['A', 'B']);
    expect(ids(filtrarGuardia(fichas, { ...SIN_FILTROS, escalaId: 'glasgow', categoria: 'Grave' }))).toEqual(['B']);
    expect(opcionesFiltroEscalas(fichas)).toEqual([{ escalaId: 'glasgow', titulo: 'Glasgow', categorias: ['Grave', 'Leve'] }]);
  });

  it('valida las etiquetas propias', () => {
    expect(problemasDeEtiqueta('Ayuno', [])).toEqual([]);
    expect(problemasDeEtiqueta('ayuno', ['Ayuno'])).toEqual(['Esa etiqueta ya existe.']);
    expect(problemasDeEtiqueta('  ', [])[0]).toContain('Escribí');
    expect(problemasDeEtiqueta('x'.repeat(21), []).join(' ')).toContain('20');
  });
});
