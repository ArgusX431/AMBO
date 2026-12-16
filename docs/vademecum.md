# Vademécum

Fichas de fármacos de uso hospitalario frecuente, en **Medicación → Vademécum** (`/medicacion/vademecum`).
Se arman desde `src/assets/contenido/vademecum.json` con el mismo molde que el resto de las fichas
(`docs/modelo-de-contenido.md`), en el módulo `medicacion`.

## Base

**Hospital Nacional Prof. Alejandro Posadas, Guía Farmacoterapéutica (versión enero 2022)**: monografías, Anexo VI
(interacciones con alimentos), Anexo VIII (antimicrobianos de uso parenteral: estabilidad y administración) y
Anexo IX (medicamentos de alto riesgo). Se cita en el campo `fuente` de cada ficha y se redacta con palabras propias.

## Qué lleva cada ficha

**Todo menos dosis.** Nada de mg/kg, dosis usuales ni esquemas: eso lo define la indicación médica.

| En `datos` | |
|---|---|
| Familia | Obligatorio |
| Presentación | Obligatorio |
| Vías | Obligatorio |
| Reconstitución | Solvente y volumen, si es un polvo |
| Estabilidad en el vial / diluido | Temperatura ambiente y heladera |
| Solvente para diluir | SF, dextrosa 5 %, etc. |
| Concentración recomendada y máxima | En mg/ml |
| Tiempo de infusión | Y volumen sugerido |
| IM | Si se puede y con qué límite por sitio |

En `cuerpo`: Para qué se usa, Administración, Precauciones (alergias, incompatibilidades),
Interacciones con alimentos (si tiene) y Cuidados de enfermería.

En `avisos`, siempre el primero:
> Sin dosis: la dosis la define la indicación médica. Verificá la reconstitución y la dilución con el protocolo y la
> farmacia de tu institución (datos de la Guía Farmacoterapéutica del Hospital Posadas, 2022).

Si es de alto riesgo, `altoRiesgo: true` (muestra el aviso de doble chequeo).

En `enlaces`, siempre la consulta oficial del **Vademécum Nacional de Medicamentos (ANMAT)**, la dirección que publica
argentina.gob.ar: `http://anmatvademecum.servicios.pami.org.ar/index.html`, con el texto
"Buscar <fármaco> en el Vademécum Nacional de Medicamentos (ANMAT)". Ahí están los prospectos aprobados de cada marca.

## Controles automáticos

`contenido-real.spec.ts` revisa que cada ficha tenga familia, presentación y vías, cite la guía, tenga el aviso
"Sin dosis" y que el texto no tenga patrones de dosis (mg/kg, "dosis adulto", "c/8 hs", "cada 12 horas").
