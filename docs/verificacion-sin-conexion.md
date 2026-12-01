# Verificación sin conexión

Ambo tiene que funcionar en modo avión: en una guardia no siempre hay señal ni wifi.
Criterio (AMBO-34): **ningún módulo de consulta necesita internet**.

## 1. Revisión del código (diciembre de 2026)

| Qué se revisó | Resultado |
|---|---|
| Pedidos de datos (`HttpClient`) | Solo leen archivos locales de `src/assets/` (`contenido/`, y en las ramas nuevas `escalas/` y `checklists/`). Ninguno apunta a un servidor |
| `fetch`, `XMLHttpRequest`, APIs externas | No se usan |
| `index.html` | No carga fuentes, scripts ni estilos de internet |
| Íconos | Ionicons se registran con `addIcons()` y quedan dentro del paquete de la app |
| `capacitor.config.ts` | No tiene `server.url`: la app nativa carga sus archivos desde el teléfono |
| Enlaces externos | Solo **Reportar un error** (abre GitHub) y las direcciones citadas en el campo `fuente`. Son opcionales: no hacen falta para consultar |

Cómo repetir la revisión:

```bash
grep -rn "http.get\|fetch(" src/app --include=*.ts | grep -v spec
grep -rn "https\?://" src/index.html src/app --include=*.ts --include=*.html | grep -v spec
```

Todo lo que aparezca tiene que leer de `assets/` o ser un enlace opcional.

## 2. Prueba en el navegador

> En el navegador la app **no** es una PWA: si se corta la conexión antes de abrir una pantalla, esa
> pantalla puede no cargar porque Angular la descarga recién cuando se abre (carga diferida). En la app
> de Android eso no pasa porque todos los archivos vienen dentro del APK. Esta prueba sirve para ver que
> el **contenido** no depende de internet.

1. `ionic serve` y abrir cada bloque del menú una vez.
2. DevTools (F12) → pestaña **Network** → marcar **Offline**.
3. Volver a recorrer los bloques, abrir fichas, usar la búsqueda global, favoritos, una escala, RCP y el carro de paro.
4. En **Network** no tiene que aparecer ningún pedido fallido a otro dominio.

## 3. Prueba en el teléfono (pendiente: AMBO-327)

1. Instalar el APK.
2. Activar el **modo avión** (sin wifi).
3. Abrir la app desde cero (cerrarla antes de las apps recientes).
4. Recorrer la misma lista del punto 2 y anotar el resultado abajo.

## Resultados

| Fecha | Dónde | Versión | Resultado | Quién |
|---|---|---|---|---|
| | Teléfono, modo avión | | Pendiente | |
