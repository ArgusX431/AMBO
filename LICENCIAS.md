# Licencias de contenido externo

Registro de cada recurso de terceros que Ambo usa o planea usar: qué licencia tiene, qué atribución pide
y qué podemos hacer con él. **Antes de cargar contenido de un recurso nuevo, se anota acá en un PR.**

Ambo es un proyecto de portfolio, sin fines de lucro. Si eso cambia, hay que revisar de nuevo todas
las licencias con cláusula "no comercial" (NC).

Estados:
- ✅ **Se puede usar** respetando la atribución indicada.
- ⚠️ **Con condiciones o pendiente de permiso**: no se carga hasta cumplirlas.
- ⛔ **No se incluye** en el repo.

## Código y librerías

| Recurso | Licencia | Estado | Notas |
|---|---|---|---|
| Angular | MIT | ✅ | |
| Ionic Framework | MIT | ✅ | |
| Ionicons (íconos de la app) | MIT | ✅ | |
| Capacitor | MIT | ✅ | |
| Vitest, Playwright | MIT / Apache 2.0 | ✅ | Solo desarrollo |

Las licencias completas de las dependencias vienen dentro de cada paquete en `node_modules`.

## Contenido propio

Las fichas (`src/assets/contenido/`), escalas (`src/assets/escalas/`) y listas de control
(`src/assets/checklists/`) se redactan con palabras propias a partir de bibliografía citada en el campo
`fuente` de cada una. No se copian textos de manuales, guías ni prospectos.

## Recursos de terceros

| Recurso | Licencia | Estado | Atribución y condiciones |
|---|---|---|---|
| Pictogramas ARASAAC | CC BY-NC-SA 4.0 | ✅ | Autor: Sergio Palao. Origen: ARASAAC (https://arasaac.org). Propiedad del Gobierno de Aragón. Uso no comercial; las obras derivadas se comparten con la misma licencia. La atribución tiene que verse en la app (pantalla "Acerca de" o junto a los pictogramas) |
| Lista de verificación de la seguridad de la cirugía (OMS) | © Organización Mundial de la Salud 2009. Todos los derechos reservados | ⚠️ | La OMS alienta adaptarla a cada servicio. Se puede presentar una versión adaptada citando a la OMS como fuente; no se reproduce el documento original |
| CIE-11 (OMS) | CC BY-ND 3.0 IGO | ✅ | Atribución a la OMS. **Sin obras derivadas**: los términos y códigos se usan tal cual, sin modificarlos |
| Omaha System | Dominio público | ✅ | Citar: The Omaha System (https://www.omahasystem.org) |
| HL7 FHIR | CC0 (especificación) | ✅ | Sin restricciones. Citar HL7 como buena práctica |
| SNOMED CT | Licencia de país miembro (Argentina, a través del centro nacional de distribución) | ⛔ | Requiere licencia propia. No se incluye ningún término ni código en el repo |
| NANDA-I, NIC, NOC | Con derechos de autor (editoriales titulares) | ⛔ | No se incluyen etiquetas, definiciones ni códigos. El módulo PAE usa estructura propia |

## Escalas de valoración

Pendiente: se completa en AMBO-69 con el estado de cada escala (Braden, Morse, Norton, Downton, EVA,
Katz, APGAR, RASS, Glasgow y otras).

## Cómo agregar un recurso

1. Buscar la licencia en la fuente oficial (no en blogs ni foros) y guardar el enlace.
2. Agregar una fila acá con licencia, estado y atribución.
3. Si pide atribución visible, sumarla en la app en el mismo PR que carga el contenido.
4. Si hace falta permiso, la fila queda en ⚠️ y el contenido no se carga hasta tenerlo por escrito.
