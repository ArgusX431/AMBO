# Modelo de contenido

Todo el contenido de Ambo se guarda en archivos JSON dentro de `src/assets/contenido/`.
Cada archivo es un **paquete** con las fichas de un módulo. El molde en TypeScript está en
`src/app/core/modelos/ficha.model.ts`. Ejemplo completo: `src/assets/contenido/ejemplo.json`.

## Campos de una ficha

| Campo | Tipo | Qué va |
|---|---|---|
| `id` | texto | Identificador único, sin espacios ni tildes. Ej.: `sol-sf-09` |
| `modulo` | texto | Uno de los 14 bloques: `calculos`, `medicacion`, `valoracion`, etc. |
| `titulo` | texto | Nombre que se muestra en la lista |
| `sinonimos` | lista de textos | Otras formas de buscarla. Ej.: `["SF", "suero fisiológico"]` |
| `avisos` | lista | Advertencias destacadas. `nivel`: `critico`, `precaucion` o `info` |
| `cuerpo` | lista de secciones | Cada sección tiene `titulo` y `puntos` (lista de textos) |
| `fuente` | texto | Bibliografía o guía de donde sale el contenido. **Obligatoria** |
| `autor` | texto | Quién redactó la ficha |
| `revisor` | texto o `null` | Quién la validó. `null` hasta que la revise **otra persona** |
| `fecha` | texto | Última revisión, formato `AAAA-MM-DD` |
| `version` | número | Empieza en 1 y suma 1 con cada cambio de contenido |

## Reglas
- Ninguna ficha se publica con `revisor: null`.
- El revisor tiene que ser distinto del autor (doble chequeo).
- Al cambiar el contenido de una ficha: actualizar `fecha`, sumar 1 a `version` y volver a revisar.
- No copiar textos de libros con derechos de autor: redactar con palabras propias e indicar la fuente.