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
