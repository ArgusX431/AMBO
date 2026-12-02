# Calculadoras

Cada calculadora tiene tres partes:

1. **La cuenta**, como función pura en `src/app/core/calculos/` (`goteo.ts`, `conversion.ts`, `dosis.ts`).
   Recibe los textos tal como los escribió el usuario y devuelve un `Calculo`: o un resultado con fórmula y
   pasos, o los errores de cada campo.
2. **La pantalla**, en `src/app/bloques/calculos/<id>/`. Solo guarda lo que se escribe y muestra el resultado.
3. **El resultado** se muestra siempre con `<app-formula-pasos>`, para que se pueda verificar a mano.

## Números

`core/utilidades/numeros.ts`:

- Coma decimal (`2,5`). También se acepta punto (`2.5`).
- **No se acepta punto de miles** (`1.000`): en dosis y volúmenes confundir 1000 con 1 es peligroso.
  Se pide escribir `1000`.
- Vacío, cero, negativo o texto: no hay resultado y se muestra el error debajo del campo.

## Calculadoras y fórmulas

| Calculadora | Fórmula | Ejemplo |
|---|---|---|
| ml/h | volumen (ml) ÷ tiempo (h) | 1000 ml en 8 h = 125 ml/h |
| Gotas/min | volumen × factor ÷ (horas × 60) | 500 ml en 8 h, factor 20 = 20,8 → 21 |
| Microgotas/min | igual, con factor 60 | 500 ml en 8 h = 62,5 → 63 |
| Conversión | según la equivalencia (1 g = 1000 mg, 1 mg = 1000 mcg, 1 l = 1000 ml, 1 h = 60 min) | 1 g = 1000 mg |
| ml a administrar | dosis indicada ÷ cantidad de la presentación × volumen | 500 mg con 1 g en 10 ml = 5 ml |

**ml a administrar** no sugiere dosis: la dosis la escribe el usuario a partir de la orden médica.
Siempre muestra el aviso de doble chequeo. Avisa si el resultado supera una unidad de la presentación.

## Tests

- Cada función tiene su `*.spec.ts` al lado.
- `criterios-calculadoras.spec.ts` junta los ejemplos de los criterios de Jira, los errores de entrada de todas
  las calculadoras y algunos bordes. Si se agrega una calculadora, se suma ahí.

## Agregar una calculadora

1. Escribir la función en `core/calculos/` con su test.
2. Crear la pantalla en `bloques/calculos/<id>/` (copiar la de ml/h como base).
3. Agregar la ruta en `app.routes.ts` y completar `ruta` en `core/modelos/calculadoras.ts`.
   El test de `calculos.page.spec.ts` verifica que la ruta exista.
