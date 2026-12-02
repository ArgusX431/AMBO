# Listas de control

Las listas para tildar (carro de paro, y más adelante bandejas o controles de turno) se arman desde
`src/assets/checklists/checklists.json`. **Una lista nueva no requiere código**: se agrega al JSON y se
abre en `/checklist/<id>`.

- Molde: `src/app/core/modelos/checklist.model.ts`
- Componente reutilizable: `<app-checklist [checklist]="lista">` (`src/app/shared/checklist/`)
- Avance guardado en el teléfono: `ProgresoChecklistService` (clave `ambo.checklists` en `localStorage`).
  Se puede reiniciar con el botón **Reiniciar control**.

## Campos

| Campo | Qué va |
|---|---|
| `id` | Identificador único (va en la URL). Ej.: `carro-de-paro` |
| `titulo`, `descripcion` | Lo que se muestra arriba |
| `modulo` | Bloque al que vuelve el botón **Volver** |
| `secciones` | Lista de `{ "titulo": "...", "items": [...] }` |
| `secciones[].items` | `{ "id": "...", "texto": "...", "ayuda": "opcional" }`. Los `id` no se repiten dentro de la lista |
| `conVencimientos` | `true` (opcional): agrega la sección de vencimientos, que resalta lo vencido y lo que vence en 30 días |
| `notas` | Aclaraciones de uso |
| `fuente` | Bibliografía. **Obligatoria** |
| `autor`, `revisor`, `fecha`, `version` | Igual que en las fichas (ver `modelo-de-contenido.md`) |

## Reglas
- Sin dosis. La medicación remite al listado aprobado por el servicio.
- Si se cambia el `id` de un ítem, el avance guardado de ese ítem se descarta solo.
- `contenido-real.spec.ts` revisa el JSON en cada PR.
