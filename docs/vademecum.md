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

## Los 50 fármacos (AMBO-114)

Elegidos de la Guía Farmacoterapéutica del Hospital Posadas entre los de uso más frecuente en internación, guardia y
quirófano, priorizando los que más preparan y administran los enfermeros. "Alto riesgo" sigue el Anexo IX de la
guía (que también incluye listados de neonatología y pediatría). Cada tarjeta carga 10 fichas.

| # | Fármaco | Grupo | Servicios donde más se usa | Alto riesgo | Tarjeta |
|---|---|---|---|---|---|
| 1 | Ceftriaxona | Antimicrobianos | Clínica, Guardia, Pediatría |  | AMBO-115 |
| 2 | Ampicilina | Antimicrobianos | Clínica, Pediatría, Neonatología |  | AMBO-115 |
| 3 | Ampicilina + sulbactam | Antimicrobianos | Clínica, Cirugía |  | AMBO-115 |
| 4 | Amoxicilina | Antimicrobianos | Pediatría, Consultorio |  | AMBO-115 |
| 5 | Cefazolina | Antimicrobianos | Quirófano (profilaxis), Cirugía |  | AMBO-115 |
| 6 | Cefalotina | Antimicrobianos | Quirófano (profilaxis), Cirugía |  | AMBO-115 |
| 7 | Ceftazidima | Antimicrobianos | Clínica, UTI |  | AMBO-115 |
| 8 | Cefepime | Antimicrobianos | UTI, Oncología |  | AMBO-115 |
| 9 | Piperacilina + tazobactam | Antimicrobianos | UTI, Clínica |  | AMBO-115 |
| 10 | Imipenem | Antimicrobianos | UTI |  | AMBO-115 |
| 11 | Meropenem | Antimicrobianos | UTI, Pediatría |  | AMBO-116 |
| 12 | Vancomicina | Antimicrobianos | UTI, Clínica, Neonatología |  | AMBO-116 |
| 13 | Gentamicina | Antimicrobianos | Neonatología, Pediatría |  | AMBO-116 |
| 14 | Amikacina | Antimicrobianos | UTI, Neonatología |  | AMBO-116 |
| 15 | Ciprofloxacina | Antimicrobianos | Clínica, Urología |  | AMBO-116 |
| 16 | Clindamicina | Antimicrobianos | Clínica, Cirugía, Obstetricia |  | AMBO-116 |
| 17 | Metronidazol | Antimicrobianos | Cirugía, Clínica |  | AMBO-116 |
| 18 | Trimetoprima + sulfametoxazol | Antimicrobianos | Clínica, Infectología |  | AMBO-116 |
| 19 | Fluconazol | Antimicrobianos | UTI, Oncología |  | AMBO-116 |
| 20 | Aciclovir | Antimicrobianos | Clínica, Pediatría |  | AMBO-116 |
| 21 | Paracetamol | Analgesia y sedación | Todos los servicios | Sí | AMBO-117 |
| 22 | Dipirona (metamizol) | Analgesia y sedación | Todos los servicios |  | AMBO-117 |
| 23 | Ketorolac | Analgesia y sedación | Guardia, Cirugía |  | AMBO-117 |
| 24 | Diclofenac | Analgesia y sedación | Guardia, Traumatología |  | AMBO-117 |
| 25 | Morfina | Analgesia y sedación | UTI, Cirugía, Cuidados paliativos | Sí | AMBO-117 |
| 26 | Tramadol | Analgesia y sedación | Clínica, Cirugía | Sí | AMBO-117 |
| 27 | Fentanilo | Analgesia y sedación | UTI, Quirófano | Sí | AMBO-117 |
| 28 | Midazolam | Analgesia y sedación | UTI, Guardia, Quirófano | Sí | AMBO-117 |
| 29 | Heparina sódica | Anticoagulación | Clínica, UTI, Hemodiálisis | Sí | AMBO-117 |
| 30 | Enoxaparina | Anticoagulación | Clínica, Cirugía, Obstetricia | Sí | AMBO-117 |
| 31 | Adrenalina | Emergencias y cardiovascular | Guardia, UTI, carro de paro | Sí | AMBO-118 |
| 32 | Noradrenalina | Emergencias y cardiovascular | UTI | Sí | AMBO-118 |
| 33 | Dopamina | Emergencias y cardiovascular | UTI, Neonatología | Sí | AMBO-118 |
| 34 | Dobutamina | Emergencias y cardiovascular | UTI, Unidad coronaria | Sí | AMBO-118 |
| 35 | Amiodarona | Emergencias y cardiovascular | UTI, Unidad coronaria, carro de paro | Sí | AMBO-118 |
| 36 | Atropina | Emergencias y cardiovascular | Guardia, Quirófano, carro de paro |  | AMBO-118 |
| 37 | Furosemida | Emergencias y cardiovascular | Clínica, UTI, Cardiología |  | AMBO-118 |
| 38 | Nitroglicerina | Emergencias y cardiovascular | Unidad coronaria, Guardia |  | AMBO-118 |
| 39 | Labetalol | Emergencias y cardiovascular | Obstetricia, UTI | Sí | AMBO-118 |
| 40 | Digoxina | Emergencias y cardiovascular | Cardiología, Clínica | Sí | AMBO-118 |
| 41 | Acenocumarol | Anticoagulación | Clínica, Consultorio | Sí | AMBO-119 |
| 42 | Omeprazol | Digestivo | Clínica, UTI, Cirugía |  | AMBO-119 |
| 43 | Metoclopramida | Digestivo | Clínica, Cirugía |  | AMBO-119 |
| 44 | Ondansetrón | Digestivo | Oncología, Cirugía, Pediatría |  | AMBO-119 |
| 45 | Butilescopolamina (hioscina) | Digestivo | Guardia, Clínica |  | AMBO-119 |
| 46 | Dexametasona | Corticoides y respiratorio | Clínica, Oncología, Pediatría |  | AMBO-119 |
| 47 | Hidrocortisona | Corticoides y respiratorio | Guardia, UTI |  | AMBO-119 |
| 48 | Salbutamol | Corticoides y respiratorio | Guardia, Pediatría |  | AMBO-119 |
| 49 | Naloxona | Antídotos | Guardia, UTI, Quirófano |  | AMBO-119 |
| 50 | Flumazenil | Antídotos | Guardia, UTI, Quirófano |  | AMBO-119 |

**En reserva** (para sumar después): diazepam, lorazepam, fenitoína, levetiracetam, haloperidol y enalapril.

**Cómo se cargan los datos de dilución**: los antimicrobianos tienen la tabla del Anexo VIII de la guía
(reconstitución, solvente, estabilidad, concentraciones y tiempos). Para el resto, la guía trae presentación y vía;
lo que falte se deja afuera antes que inventarlo, y se completa en la validación.
