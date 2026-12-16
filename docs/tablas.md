# Tablas de consulta

Las tablas (calibres de catéteres, insulinas, oxigenoterapia, tubos de laboratorio...) se arman desde
`src/assets/tablas/tablas.json`. **Una tabla nueva no requiere código**: se agrega al JSON y aparece sola
en su bloque (sección "Tablas y listas") y en `/tabla/<id>`.

- Molde: `src/app/core/modelos/tabla.model.ts`
- Componente: `<app-tabla [tabla]="t">`. En el teléfono cada fila es una tarjeta; la primera columna es el título.
- Listado por bloque: `<app-herramientas-modulo modulo="medicacion">` (también lista las checklists del bloque).

## Campos

| Campo | Qué va |
|---|---|
| `id`, `titulo`, `descripcion`, `modulo` | Igual que en las escalas |
| `columnas` | `[{ "id": "calibre", "titulo": "Calibre" }, ...]`. La primera es el título de cada fila |
| `filas` | `[{ "celdas": { "calibre": "18 G", "uso": "..." }, "color": { "nombre": "verde", "hex": "#2E8B57" } }]`. El color es opcional |
| `colorPersonalizable` | `true` (opcional): el usuario puede cambiar el color de cada fila según su hospital (se guarda en el teléfono). Cada fila necesita `id` |
| `avisos` | Como en las fichas: `{ "nivel": "info", "texto": "..." }` |
| `notas`, `fuente`, `autor`, `revisor`, `fecha`, `version` | Como en las fichas |

## Reglas
- Sin dosis. `contenido-real.spec.ts` revisa el JSON en cada PR.
- Los colores llevan borde para verse en modo claro y en modo noche. Igual, se nombra el color en texto.
