# Lenguaje enfermero: modelo de datos común

Modelo en `src/app/core/modelos/lenguaje-enfermero.model.ts`. Lo comparten los módulos de diagnósticos enfermeros y del sistema Omaha. No usa base de datos: los datos vienen de JSON en `src/assets`.

## Piezas

| Pieza | Qué guarda |
|---|---|
| `DiagnosticoEnfermero` | Diagnóstico o problema: `sistema` (`NANDA` u `Omaha`), `titulo`, `tipo` (`real`, `riesgo`, `promocion`), `dominio`, `relacionadoCon` (r/c) y `manifestadoPor` (m/p). |
| `ResultadoEnfermero` | Resultado esperado con sus `indicadores` y una `escala` de 1 (peor) a 5 (mejor). `ESCALA_GENERICA` sirve cuando no hay una propia. |
| `IntervencionEnfermera` | Intervención con `actividades`. En Omaha lleva `categoria` (enseñanza, orientación y consejo; tratamientos y procedimientos; gestión de casos; vigilancia). |
| `PlanCuidados` | Junta diagnóstico, resultado con puntaje inicial y meta, e intervenciones. |

## Enunciado

`enunciado()` arma la frase según el tipo:

- **Real:** `<título> r/c <factores relacionados> m/p <características>`
- **Riesgo:** `Riesgo de <título> r/c <factores de riesgo>` (sin m/p)
- **Promoción:** `Disposición para mejorar <título> m/p <características>`

El título se guarda sin prefijo; el prefijo lo pone el enunciado.

## Validación

`problemasDeDiagnostico()`, `problemasDeEscala()` y `problemasDePlan()` devuelven la lista de problemas de forma (vacía si está todo bien). Los tests de contenido los usan para que ningún JSON entre incompleto.

## Sistema Omaha

`src/app/core/modelos/omaha.ts` trae la traducción propia de los 4 dominios (ambiental, psicosocial, fisiológico y conductas relacionadas con la salud), los 42 problemas y los dos juegos de modificadores: tipo (promoción de la salud, potencial y real, que coinciden con `TipoDiagnostico`) y alcance (individual, familiar y comunitario). Cada problema guarda su nombre original en inglés. Fuente: https://www.omahasystem.org/problemclassificationscheme

El esquema de intervenciones está en el mismo archivo: `CATEGORIAS_OMAHA` (las 4 categorías, en el mismo orden que `CATEGORIAS_INTERVENCION`) y `OBJETIVOS_OMAHA` (los 75 objetivos, o *targets*, más "otro"), con traducción propia y nombre original. Fuente: https://www.omahasystem.org/interventionscheme

La escala de resultados está en `ESCALA_CCE`: Conocimiento, Conducta y Estado, cada uno del 1 al 5 con `NivelResultado` del modelo común y sus anclas originales. Fuente: https://www.omahasystem.org/problemratingscaleforoutcomes

Los mismos datos están en `src/assets/lenguaje/omaha.json`, que es lo que lee la app con `LenguajeService.cargarOmaha()`. Un test compara el JSON con `omaha.ts`: si se cambia uno, hay que cambiar el otro.

## Omaha con formato de enunciado enfermero

En el buscador, al tocar un problema Omaha se abre un armador de enunciado: se elige el modificador (real, potencial/riesgo o promoción) y el alcance, se escribe el problema con palabras propias y se cargan las causas (r/c) y los signos (m/p), uno por línea. `diagnosticoDesdeOmaha()` arma el `DiagnosticoEnfermero` con `sistema: 'Omaha'`, `enunciado()` produce la frase y `problemasDeDiagnostico()` avisa lo que falta. En riesgo no hay m/p. No se usan etiquetas NANDA-I.

## Derechos de autor

Los títulos, definiciones y actividades se escriben con palabras propias. No se copian etiquetas, definiciones ni códigos de NANDA-I, NOC o NIC. Del sistema Omaha se usa la estructura (problemas, escala de 1 a 5 e intervenciones por categoría), siempre redactada por el equipo.

## Biblioteca personal (AMBO-266 a 269)

`/pae/biblioteca` guarda, solo en el teléfono y cifrado, el material propio de cada usuario:

- **Diagnósticos** (`biblioteca-diagnosticos`): título con palabras propias, tipo (real, riesgo o promoción),
  dominio, r/c y m/p. Se validan con `problemasDeDiagnostico()` y muestran el enunciado.
- **Resultados** (`biblioteca-resultados`): título, indicadores y escala de 1 a 5 (arranca con `ESCALA_GENERICA` y se
  puede editar).
- **Intervenciones** (`biblioteca-intervenciones`): título y actividades.
- **Relaciones** (`biblioteca-relaciones`, con el id del diagnóstico): qué resultados e intervenciones van con cada
  diagnóstico. `BibliotecaService.sugerencias()` las devuelve al elegir el diagnóstico en un PAE nuevo.

Al borrar un resultado o una intervención se saca de las relaciones; al borrar un diagnóstico se borra su relación.

## Constructor de PAE (AMBO-276 a 279)

`/pae/planes` lista los PAE y crea uno nuevo desde una ficha de Mi guardia o en blanco. `/pae/plan/:id` tiene cuatro
pasos, y cada cambio se guarda cifrado en el teléfono (colección `pae`):

1. **Valoración:** precarga de la ficha, sin reescribir: paciente, antecedentes, alergias, estudios y la última
   aplicación de cada escala. "Actualizar con la ficha" vuelve a leerla sin perder lo escrito.
2. **Diagnóstico:** de la biblioteca personal o de Omaha (con `diagnosticoDesdeOmaha()`). Cada uno muestra el sistema.
3. **Planificación:** resultado con puntaje inicial y meta (escala de 1 a 5 del resultado) e intervenciones. Lo
   relacionado en la biblioteca aparece primero y se puede usar de una vez. En Omaha cada intervención lleva categoría.
4. **Ejecución y evaluación:** se tildan notas del registro y balances de la ficha, o se agregan actividades propias.
   Para cada diagnóstico se muestran el puntaje inicial, la meta y el de evaluación, y si se alcanzó la meta.

## Exportar el PAE (AMBO-280 a 284)

- **PDF anónimo:** `bloquesPdfPae(pae, true)` reemplaza el identificador por "Paciente A", quita sector y cama y deja
  solo la hora en la ejecución. El PDF lo arma `generarPdf()` (`core/utilidades/pdf.ts`) en el teléfono, sin
  servicios externos ni paquetes.
- **PDF completo:** lleva el identificador y un aviso de confidencialidad. Solo se genera con la casilla de
  confirmación tildada.
- **Caso de estudio:** `paeAnonimo()` guarda una copia en Mis PAE sin identificador, sector, cama, ficha ni fechas
  (las horas quedan relativas).
- **Entrega del archivo:** `ArchivosService` usa el token `ENTREGADOR`. Por ahora comparte con el navegador si puede, y
  si no, descarga. En el teléfono falta conectarlo con `@capacitor/share` y `@capacitor/filesystem` (AMBO-282).

## Practicar el PAE con un caso ficticio (AMBO-308 y 309)

Cada caso ficticio tiene el enlace "Practicar el PAE con este caso" (`/pae/desde-caso/:casoId`). Arma un PAE de
práctica con la situación y "qué valorar" del caso y abre el constructor con Omaha elegido para los diagnósticos. Los
problemas e intervenciones los arma el estudiante. Los tests usan los 16 casos como datos de prueba y verifican que no
tengan textos de NANDA, NOC ni NIC.
