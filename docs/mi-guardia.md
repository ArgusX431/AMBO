# Mi guardia

Fichas de los pacientes a cargo durante el turno. Se guardan en la base cifrada del teléfono
(`DatosLocalesService`, colección `pacientes`) y no salen del teléfono. En el navegador la sección muestra un aviso,
porque la base solo existe en la app instalada.

## Identificador mínimo (AMBO-247)

Cada ficha lleva solo: iniciales o alias (hasta 12 caracteres), edad, sexo, sector y cama.
`problemasDeFicha()` (en `core/modelos/paciente.ts`) no deja guardar si:

- el identificador parece un DNI o cualquier número de 6 dígitos o más (con o sin puntos);
- el identificador parece un nombre y apellido (dos palabras de tres letras o más);
- en el sector, la cama o las secciones aparece un número que parece un documento.

No hay ningún campo para fotos.

## Pantallas

| Ruta | Qué hace |
|---|---|
| `/mi-guardia` | Pacientes a cargo, ordenados por sector y cama (AMBO-254), y fichas archivadas (AMBO-249) |
| `/mi-guardia/nueva` | Crear ficha con sus secciones (AMBO-247 y 248) |
| `/mi-guardia/ficha/:id` | Ficha: secciones, registro de enfermería con fecha y hora (AMBO-253), archivar y borrar |
| `/mi-guardia/ficha/:id/editar` | Editar datos y secciones sin perder el registro (AMBO-249) |

## Tests

`PacientesService` y las pantallas se prueban con `DatosLocalesFalso` (`core/datos/datos-locales-falso.ts`),
una base en memoria con el mismo comportamiento que el servicio real.

## Alta, borrado automático y casos anónimos (AMBO-250 a 252)

- **Dar de alta** ofrece tres opciones: archivar, guardar como caso anónimo o borrar.
- El **caso anónimo** (`anonimizar()`, colección `casos-anonimos`) guarda edad, sexo, sector, secciones, notas,
  escalas y balances. No guarda el identificador, la cama ni las fechas: los tiempos quedan como "+2 h 30 min"
  desde el primer registro. Antes de confirmar, la app pide revisar que el texto libre no tenga nombres.
- **Borrado automático:** en *Cuenta y privacidad* se elige el plazo (1, 7, 30 o 90 días, o nunca; por defecto 30).
  Corre desde que la ficha se archiva. Las fichas activas nunca se borran solas. Si una archivada vuelve a la guardia,
  se cancela el borrado. Se revisa cada vez que se abre Mi guardia.
- **Escalas y balances:** cuando una escala está completa, o el balance hídrico tiene movimientos, aparece
  "Guardar en la ficha de…" con los pacientes a cargo. Se ven en la ficha con fecha y hora.
- Casos guardados: `/mi-guardia/casos`.

## Tareas, recordatorios y cierre (AMBO-255, 256 y 259)

- **Tareas y controles:** cada ficha tiene tareas con hora (formato 24 h). La pestaña *Tareas* de Mi guardia junta las
  de todos los pacientes a cargo, ordenadas por hora, y se marcan como hechas.
- **Recordatorio:** `textoRecordatorio()` arma "Tenés 2 tareas pendientes", sin datos del paciente. Se ve arriba en
  Mi guardia. La notificación del sistema pasa por el token `NOTIFICADOR`; falta conectarlo con
  `@capacitor/local-notifications` cuando se instale el paquete (por ahora no hace nada).
- **Cierre de guardia:** archiva o borra todas las fichas a cargo y vacía el balance hídrico. Pide un segundo toque
  para confirmar.

## Pase de guardia (AMBO-257 y 258)

`/mi-guardia/pase` arma una tarjeta ISBAR por paciente a cargo con `armarPase()`:

| Letra | De dónde sale |
|---|---|
| I · Identificación | "Paciente N" (o el identificador si se activa la opción), edad, sexo, sector y cama |
| S · Situación | La última nota del registro |
| B · Antecedentes | Antecedentes, alergias (o "sin dato") y estudios |
| A · Evaluación | La última aplicación de cada escala, el último balance, la sección Notas y las notas anteriores |
| R · Recomendación | Indicaciones y tareas pendientes |

"Copiar" y "Compartir" (si el sistema lo permite) usan `textoPase()`. Por defecto el texto no lleva el
identificador; para incluirlo hay que activar el interruptor, que muestra un aviso.
Basado en: Centro Colaborador de la OMS sobre Soluciones para la Seguridad del Paciente, *Comunicación durante el
traspaso de pacientes*, Soluciones para la seguridad del paciente, volumen 1, solución 3 (mayo de 2007), que recomienda
una técnica estandarizada como SBAR. ISBAR le suma la identificación.

## Prioridad, etiquetas y filtros (AMBO-260 a 262)

- **Prioridad:** alta, media o baja, la elige el profesional en la ficha. La app no calcula riesgo.
- **Etiquetas propias:** se crean desde la ficha (por ejemplo "Aislamiento") y se guardan en el teléfono
  (`ambo.guardia.etiquetas`). Se borran en *Cuenta y privacidad*, y al borrarlas se sacan de las fichas.
- **Filtros de la guardia:** por prioridad (o "sin prioridad"), por etiqueta y por escala. Por escala se usa la
  categoría de la propia escala (su interpretación) en la última aplicación guardada en la ficha.

## Heridas (AMBO-263)

Cada ficha puede tener heridas (ubicación y tipo). En `/mi-guardia/ficha/:id/herida/:heridaId` se cargan controles
con largo, ancho y profundidad en cm (con coma o punto), estadio si es por presión, lecho, exudado, bordes y piel,
y una nota. La evolución se muestra por fecha, la más reciente arriba, con el cambio de largo × ancho respecto del
control anterior (es una aproximación, no un área exacta). No hay fotos. Los campos siguen el checklist
"Valoración de una herida", y los estadios son los de la pantalla de estadios (NPIAP 2016).

## Datos del teléfono (AMBO-285 a 287)

En *Cuenta y privacidad > Datos del teléfono*:

- **Copia cifrada:** `CopiaSeguridadService.exportar()` junta todos los registros de la base y los ajustes `ambo.*`,
  y los cifra con AES-GCM de 256 bits. La clave sale de la contraseña del usuario con PBKDF2-SHA256 (310.000
  iteraciones, sal al azar). El archivo `ambo-copia-AAAA-MM-DD.ambo` no tiene nada legible sin la contraseña.
- **Restaurar:** se elige el archivo, se pone la contraseña y se confirma con un segundo toque. Reemplaza todo lo que
  hay en el teléfono. Con otra contraseña no toca nada.
- **Borrar todo:** dos pasos, el segundo pide escribir BORRAR. Borra la base y los ajustes de Ambo, y recarga la app.

## Bitácora de prácticas (AMBO-301 a 303)

En *Estudio y prácticas > Bitácora*: horas por fecha y rotación (de a media hora), y procedimientos elegidos de una
lista, marcados como hechos o vistos. El resumen muestra el total por rotación y cuántas veces se hizo o vio cada
procedimiento. El PDF para la escuela lleva solo esos totales, sin notas ni datos de pacientes. Colecciones
`bitacora-horas` y `bitacora-procedimientos`.

## Seguridad: PIN, bloqueo y pantalla privada (AMBO-106, 108 y 109)

- **PIN:** de 4 a 6 números, sin repetidos ni seguidos. Se guarda solo un hash PBKDF2-SHA256 con sal al azar
  (`ambo.pin`), nunca el PIN. Con PIN activado, la app arranca bloqueada. Después de 5 errores hay que esperar 30 s.
- **Bloqueo por inactividad:** 1, 5, 15 o 30 minutos sin tocar la app (o en segundo plano), o solo al abrirla. Se
  configura en *Cuenta y privacidad > Seguridad*. Mientras está bloqueada, la app queda inerte detrás de la pantalla
  de PIN. La huella o el rostro (AMBO-107) necesitan un plugin.
- **Pantalla privada:** en Android, `MainActivity` activa `FLAG_SECURE` para toda la app: no se permiten capturas ni
  grabaciones de pantalla, y en "apps recientes" se ve en blanco.

## Gasometría (AMBO-174 a 177)

`/laboratorio/gasometria` muestra los valores de referencia con su fuente y un asistente paso a paso
(`core/calculos/gasometria.ts`): pH, componente respiratorio y metabólico, trastorno principal y compensación.

- Referencias: pH 7,35 a 7,45, PaCO₂ 35 a 45 mmHg y exceso de base −2 a +2 (Sánchez Díaz y col., Medicina Crítica
  2018); HCO₃⁻ 22 a 28 mmol/L y PaO₂ 75 a 100 mmHg (MedlinePlus).
- Compensación: en lo metabólico, PaCO₂ esperada con Winter, (1,5 × HCO₃⁻) + 8 ± 2, y (0,7 × HCO₃⁻) + 21 ± 2 en la
  alcalosis. En lo respiratorio, el HCO₃⁻ esperado por cada 10 mmHg de cambio de la PaCO₂, agudo o crónico, según el
  Manual MSD, con ± 2 de tolerancia.
- Con pH normal y valores alterados, indica si puede ser un trastorno compensado o uno mixto.
- La ficha "Gasometría arterial: muestra y cuidados" cubre el antes, el manejo de la muestra, los cuidados del sitio
  y el registro, sin describir la técnica de punción.
