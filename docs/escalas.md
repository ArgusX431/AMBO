# Escalas

Todas las escalas se arman desde un solo archivo: `src/assets/escalas/escalas.json`.
**Una escala nueva no requiere código**: se agrega al JSON y aparece en su bloque.

El molde en TypeScript está en `src/app/core/modelos/escala.model.ts`, y la cuenta del puntaje en
`src/app/core/utilidades/puntaje-escala.ts`.

## Campos de una escala

| Campo | Qué va |
|---|---|
| `id` | Identificador único, sin espacios ni tildes. Ej.: `apgar` |
| `titulo` | Nombre que se muestra |
| `sinonimos` | Otras formas de buscarla |
| `modulo` | Bloque donde aparece (por ahora, `valoracion`) |
| `descripcion` | Una o dos líneas: qué evalúa y cómo se puntúa |
| `items` | Lista de ítems. Cada uno tiene `id`, `titulo`, `ayuda` (opcional), `abreviatura` (opcional, para mostrar subtotales como "O4 V5 M6") y `opciones` |
| `items[].opciones` | Lista de `{ "texto": "...", "puntos": 2 }`. Se elige una sola por ítem |
| `interpretacion` | Rangos `{ "desde": 0, "hasta": 3, "texto": "...", "nivel": "critico" }`. Incluyen los extremos y tienen que cubrir todos los puntajes posibles sin huecos ni superposiciones |
| `notas` | Aclaraciones de uso que se muestran debajo del resultado |
| `fuente` | Bibliografía. **Obligatoria** |
| `licencia` | Licencia o permiso de uso. **Obligatoria**. Revisar `LICENCIAS.md` antes de cargar una escala |
| `autor`, `revisor`, `fecha`, `version` | Igual que en las fichas (ver `modelo-de-contenido.md`) |

## Reglas
- **Antes de cargar una escala, verificar su licencia** (AMBO-69). Algunas, como Braden, requieren permiso.
- Los textos se redactan con palabras propias.
- El test `contenido-real.spec.ts` revisa el JSON en cada PR: fuente, licencia, opciones y que la interpretación no tenga huecos.
