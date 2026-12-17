# Modelo de contenido

Todo el contenido de Ambo se guarda en archivos JSON dentro de `src/assets/contenido/`.
Cada archivo es un **paquete** con las fichas de un módulo.
Cada paquete nuevo se agrega también a `src/assets/contenido/indice.json`, que es la lista que usa
la **búsqueda global** (`/buscar`) para buscar en todos los módulos. El molde en TypeScript está en
`src/app/core/modelos/ficha.model.ts`. Ejemplo completo: `src/assets/contenido/ejemplo.json`.

## Campos de una ficha

| Campo | Tipo | Qué va |
|---|---|---|
| `id` | texto | Identificador único, sin espacios ni tildes. Ej.: `sol-sf-09` |
| `modulo` | texto | Uno de los 14 bloques: `calculos`, `medicacion`, `valoracion`, etc. |
| `titulo` | texto | Nombre que se muestra en la lista |
| `categoria` | texto (opcional) | Grupo dentro del módulo; la lista agrupa por este campo, en el orden en que aparecen. Ej.: `Cristaloides` |
| `datos` | lista (opcional) | Datos rápidos en tabla arriba del cuerpo: `{ "etiqueta": "Osmolaridad", "valor": "Aprox. 308 mOsm/L" }` |
| `altoRiesgo` | `true` (opcional) | Medicamento de alto riesgo: muestra la etiqueta en la lista y el aviso de doble chequeo arriba de la ficha |
| `usarEnCalculos` | `true` (opcional) | Solución que se puede pasar a la calculadora de goteo y al balance |
| `sinonimos` | lista de textos | Otras formas de buscarla. Ej.: `["SF", "suero fisiológico"]` |
| `avisos` | lista | Advertencias destacadas. `nivel`: `critico`, `precaucion` o `info` |
| `cuerpo` | lista de secciones | Cada sección tiene `titulo` y `puntos` (lista de textos). Opcional: `irA`, enlaces a otras pantallas de la app que se muestran debajo de los puntos: `{ "texto": "Bandeja de canalización", "ruta": "/bandeja/canalizacion" }`. Un test controla que cada ruta exista. |
| `enlaces` | lista (opcional) | Consultas oficiales que se abren en el navegador: `{ "texto": "...", "url": "https://..." }` |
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

## Cómo se muestra
- **Lista y buscador:** en la página del bloque, `<app-lista-fichas paquete="<nombre-del-json>"></app-lista-fichas>`.
- **Ficha completa:** al tocar una ficha se abre `/ficha/<nombre-del-json>/<id>`, con los avisos arriba,
  el contenido en el medio y el respaldo (fuente, autor, revisor, fecha y versión) abajo.
  Las fichas con `revisor: null` muestran **Pendiente de revisión**.
- **Avisos:** se dibujan con `<app-aviso nivel="critico|precaucion|info">texto</app-aviso>`, que también
  se puede usar en cualquier otra pantalla (calculadoras, RCP, etc.).
- **Reportar un error:** cada ficha tiene un botón que abre un issue nuevo en GitHub con el título, id,
  paquete y versión de la ficha ya cargados. La dirección del formulario se configura en
  `src/environments/environment.ts` (`reporteErroresUrl`).

## Paquetes existentes
| Paquete | Módulo | Estado |
|---|---|---|
| `medicacion.json` | Medicación y terapia EV | 18 fichas de soluciones (AMBO-60, 61 y 62). Borrador del Equipo Ambo: **todas pendientes de revisión** (AMBO-63). |
| `ejemplo.json` | — | Solo como ejemplo del formato. No figura en `indice.json`. |
