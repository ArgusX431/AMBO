# Accesibilidad

Objetivo: que Ambo se pueda usar con letra grande, en modo noche y con lector de pantalla (TalkBack en Android).
Referencia: WCAG 2.1, nivel AA.

## Qué se hizo (AMBO-33)

| Tema | Cambio |
|---|---|
| Idioma | `<html lang="es">`: el lector pronuncia en español |
| Zoom | Se quitó `user-scalable=no` y `maximum-scale`: se puede ampliar con dos dedos |
| Botón del menú | `aria-label="Abrir menú"` en todas las pantallas |
| Buscadores | `aria-label` igual al texto de ayuda (el placeholder solo no alcanza) |
| Selectores de tema y de letra | `aria-labelledby` apuntando al título de cada selector |
| Íconos | Todos los íconos decorativos llevan `aria-hidden="true"`. Los botones que son solo un ícono (la estrella de favoritos) tienen `aria-label` |
| Avisos | Los críticos usan `role="alert"`; el resto, `role="note"` |
| Resultados que cambian | Puntaje de escalas, avance de listas y escenario de RCP con `aria-live="polite"` |
| Contraste | Ver abajo |

## Contraste

El amarillo (`warning`) y el verde (`success`) de Ionic no llegan a 4.5:1 sobre fondo blanco
(el amarillo da 2.1:1). Para texto se usan dos variables propias, definidas en `src/global.scss`:

| Variable | Claro (sobre blanco) | Noche (sobre #121212) |
|---|---|---|
| `--ambo-texto-precaucion` | `#8a5a00` · 5.9:1 | `#ffce31` · 12.6:1 |
| `--ambo-texto-exito` | `#1b7a3a` · 5.4:1 | `#2dd55b` · 9.6:1 |

El test `core/utilidades/contraste.spec.ts` calcula el contraste de estos colores en cada PR.
Si se cambian en `global.scss`, hay que cambiarlos también en `COLORES_TEXTO` (`contraste.ts`).

## Cómo probar con TalkBack (pendiente: necesita la app en Android, AMBO-327)

1. Instalar la app en el teléfono (Android Studio → Run).
2. Ajustes → Accesibilidad → TalkBack → activar.
3. Recorrer con deslizamiento a la derecha y verificar que:
   - El botón del menú se anuncia como "Abrir menú, botón".
   - Cada bloque del menú se anuncia por su nombre.
   - Los buscadores dicen qué buscan.
   - La estrella dice "Agregar a favoritos" o "Quitar de favoritos".
   - Los avisos críticos se leen apenas aparecen.
   - Al responder una escala o tildar un ítem, se anuncia el puntaje o el avance.
4. Repetir con letra **Muy grande** y en modo noche.

Mientras tanto se puede revisar en la PC con Chrome → DevTools → Lighthouse → Accesibilidad.
