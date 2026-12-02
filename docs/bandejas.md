# Bandejas

Cada bandeja se muestra como una **lámina numerada**: un dibujo vectorial (SVG) con números de referencia que se pueden ocultar, donde cada elemento se puede tocar. Al tocarlo se resalta
y abre su ficha: foto real (cuando exista), nombre, cómo se lo llama en el hospital, para qué sirve, calibres y dónde
se guarda. También hay una lista de elementos debajo del dibujo.

## Archivos

| Qué | Dónde |
|---|---|
| Datos de las bandejas y sus elementos | `src/assets/bandejas/bandejas.json` |
| Fotos reales de cada elemento (AMBO-75) | `src/assets/bandejas/fotos/<bandeja>-<elemento>.webp` (menos de 300 KB) |
| Dibujo de cada bandeja | `src/app/shared/bandejas/ilustraciones/<bandeja>.component.html` |
| Pantalla | `src/app/shared/vista-bandeja/` (ruta `/bandeja/<id>`) |

## Agregar una foto real

1. Sacar la foto del elemento sobre fondo neutro, sin personas ni datos.
2. Pasarla a WebP y guardarla en `src/assets/bandejas/fotos/`.
3. En `bandejas.json`, completar `"foto": "assets/bandejas/fotos/nebulizacion-mascara.webp"` en ese elemento.

## Dibujar una bandeja nueva

1. Copiar `nebulizacion.component.*` con el nombre de la bandeja.
2. Dibujar cada elemento dentro de un `<g>` con las mismas propiedades que los de nebulización (`class="elemento"`,
   `role="button"`, `tabindex="0"`, `aria-label` y los eventos de click y teclado). Para elementos finos, agregar un
   `<rect class="zona">` invisible que agrande el área para tocar.
3. Agregar la posición del número de cada elemento en `posiciones` (estilo lámina: el número es el orden del elemento en el JSON).
4. Agregar el `@case` en `vista-bandeja.page.html` y poner `"disponible": true` en el JSON.
5. El test del dibujo verifica que cada elemento del JSON tenga su pieza y que no sobre ninguna.
