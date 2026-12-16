# Cómo trabajamos en Ambo

Guía del equipo (Nahuel Zagardía y Agustina Gómez). Si algo de esto cambia, se actualiza acá en un PR.

## 1. Tarjetas en Jira

Todo trabajo sale de una tarjeta del proyecto **AMBO** en Jira.

| Estado | Cuándo |
|---|---|
| Tareas por hacer | Todavía nadie la empezó |
| En curso | Alguien creó la rama y está trabajando |
| En revisión | El PR está abierto y espera revisión |
| Finalizada | El PR se mergeó a `develop` |

## 2. Ramas

- `main`: versiones publicadas. No se trabaja directo acá.
- `develop`: lo último que funciona. Las ramas salen de acá y vuelven acá.
- Una rama por tarjeta: `feature/AMBO-<n>-descripcion-corta`, por ejemplo `feature/AMBO-30-favoritos`.

```bash
git checkout develop
git pull
git checkout -b feature/AMBO-30-favoritos
```

Si una tarjeta necesita el código de otra que todavía no se mergeó, la rama sale de esa otra
(**rama encadenada**) y el PR lo aclara arriba de todo. Se mergean en orden.

## 3. Commits

- Empiezan con la clave de la tarjeta: `AMBO-30 Favoritos: estrella en cada ficha`.
- En español, en presente y cortos. Un commit por cambio con sentido propio.
- Sin coautores automáticos ni firmas de herramientas.

## 4. Pull requests

- Título: igual que el commit principal (`AMBO-n ...`). Destino: `develop`.
- Se completa la plantilla (`.github/pull_request_template.md`): qué se hizo, cómo probarlo y los criterios de la tarjeta.
- El check **Tests y build** corre en cada push a una rama `feature/` y en cada PR. Tiene que estar en verde: `develop` está protegida y no deja mergear en rojo.
- **Revisión cruzada**: el PR lo revisa la otra persona antes del merge.
- Al mergear, la tarjeta pasa a **Finalizada** y se borra la rama.

## 5. Definición de "Hecho"

Una tarjeta está hecha cuando:

1. Cumple todos los criterios de aceptación de Jira (o el PR explica cuál queda pendiente y por qué).
2. Tiene tests para lo nuevo y `npm run test:unit` pasa.
3. El check **Tests y build** está en verde.
4. Las pantallas nuevas se probaron en vista de celular, en modo claro y en modo noche.
5. La otra persona la revisó.
6. Si hay contenido clínico, cumple las reglas de abajo.

## 6. Contenido clínico

- Redactado con palabras propias y con **fuente** citada.
- **Sin dosis** y sin sugerir diagnósticos.
- **Sin datos de pacientes reales**.
- Autor y revisor son personas distintas. Una ficha con `revisor: null` es un borrador y no se publica.
- Antes de cargar una escala o recurso de terceros, revisar su licencia en `LICENCIAS.md`.

Detalle de los campos: `docs/modelo-de-contenido.md`.

## 7. Comandos útiles

```bash
npm install          # primera vez
ionic serve          # ver la app en el navegador
npm run test:unit    # tests unitarios
npm run build        # compilar
```
