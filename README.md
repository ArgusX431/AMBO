# Ambo · enfermería de bolsillo

App móvil de consulta rápida para estudiantes de enfermería y enfermeros: fichas de medicación y
soluciones, escalas de valoración, herramientas de emergencia y cálculos, todo **sin conexión**.

Proyecto de portfolio de **Nahuel Zagardía** y **Agustina Gómez**, enfermeros y estudiantes de
Desarrollo de Software.

> ⚠️ Ambo es material de estudio y consulta. No reemplaza el criterio profesional, las indicaciones
> médicas ni los protocolos de cada institución. El contenido clínico está en revisión.

## Capturas

<!--
Guardar las capturas en docs/capturas/ (vista de celular, Ctrl + Shift + M en Chrome)
y reemplazar este comentario por la tabla:

| Menú | Ficha | Escala | RCP | Modo noche |
|---|---|---|---|---|
| ![Menú](docs/capturas/menu.png) | ![Ficha](docs/capturas/ficha.png) | ![Escala](docs/capturas/escala.png) | ![RCP](docs/capturas/rcp.png) | ![Modo noche](docs/capturas/noche.png) |
-->

*Próximamente.*

## Funcionalidades

- **14 bloques** en el menú lateral: cálculos, medicación, valoración, procedimientos, laboratorio,
  patologías, cuidados, emergencias, bioseguridad, mi guardia, PAE, estudio, legislación y cuenta.
- **Fichas de medicación y soluciones** agrupadas por categoría, con avisos de seguridad destacados
  y respaldo (fuente, autor, revisor, versión).
- **Búsqueda global** por nombre, sinónimo o sigla (SF, RL, Dx 5 %).
- **Favoritos** guardados en el teléfono.
- **Motor de escalas**: cada escala se arma desde un JSON, con puntaje e interpretación (APGAR).
- **Emergencias**: selector de escenario de RCP y control del carro de paro con avance guardado.
- **Modo noche** (claro, noche o automático) y **tamaño de letra** en tres niveles.
- **Accesibilidad**: etiquetas para lector de pantalla y contraste AA.
- **Reportar un error** desde cada ficha.

## Stack

| | |
|---|---|
| Framework | Angular 22 (componentes standalone, signals) + Ionic 9 |
| Nativo | Capacitor 8 (Android) |
| Lenguaje | TypeScript |
| Tests | Vitest (unitarios), Playwright (e2e) |
| CI | GitHub Actions: tests y build en cada PR |
| Gestión | Jira (proyecto AMBO), ramas `feature/AMBO-n` y PR a `develop` |

El contenido vive en archivos JSON dentro de `src/assets/`: la app no necesita servidor ni internet
para consultar.

## Cómo correrlo

Requisitos: Node.js 24 (la versión que usa el CI), npm e Ionic CLI (`npm install -g @ionic/cli`).

```bash
git clone https://github.com/ArgusX431/AMBO.git
cd AMBO
npm install
ionic serve          # abre la app en el navegador
npm run test:unit    # tests unitarios
npm run build        # compilación de producción
```

## Estructura

```
src/app/
  bloques/      una carpeta por bloque del menú
  core/         modelos, servicios y utilidades
  shared/       componentes reutilizables (aviso, lista de fichas, escala, lista de control…)
src/assets/
  contenido/    fichas por módulo
  escalas/      escalas de valoración
  checklists/   listas de control
docs/           documentación del contenido y de accesibilidad
```

## Documentación

- [Cómo trabajamos](CONTRIBUTING.md)
- [Licencias de contenido externo](LICENCIAS.md)
- [Modelo de contenido de las fichas](docs/modelo-de-contenido.md)
- [Términos de uso y aviso legal](docs/legal/terminos.md)
- [Política de privacidad](docs/legal/privacidad.md)

## Contenido clínico

Cada ficha se redacta con palabras propias y cita su fuente. No incluye dosis, no sugiere
diagnósticos y no contiene datos de pacientes. Una ficha sin revisor es un borrador.
¿Encontraste un error? Usá el botón **Reportar un error** de la ficha o abrí un
[issue](https://github.com/ArgusX431/AMBO/issues/new).
