# G01 Drive

Lanzador para usar un iPad (7.ª generación, iPadOS 18) como pantalla del SWM G01.

**Qué incluye:** velocímetro GPS con aviso de límite, rumbo, altitud, clima, datos del viaje, gasolina estimada en galones, aviso de mantenimiento, lanzador de apps por categorías, destinos favoritos que abren Waze o Google Maps, botones para ejecutar atajos, modo noche y funcionamiento sin internet.

## Publicarlo con GitHub Pages (gratis)

1. En github.com: **New repository** → nombre `g01-drive` → *Public* → **Create**.
2. **Add file → Upload files** → arrastra `index.html`, `manifest.webmanifest`, `sw.js` y la carpeta `icons` → **Commit**.
3. **Settings → Pages** → *Source: Deploy from a branch* → `main` / `(root)` → **Save**.
4. En 1–2 minutos queda en `https://TU-USUARIO.github.io/g01-drive/`.

## Instalarlo en el iPad

1. Abre ese enlace en **Safari** y acepta el permiso de ubicación.
2. **Compartir → Agregar a pantalla de inicio**.
3. Ábrelo desde el ícono "G01": se ve a pantalla completa y funciona sin internet (menos el clima).
4. En Ajustes del iPad → Safari → Ubicación (o Privacidad → Localización → Sitios web de Safari), elige **Permitir**.

## Personalizar

Todo se cambia desde el botón **Ajustes** de la app:

- **General:** navegador preferido, límite de velocidad, horario del modo noche y clima.
- **Apps:** agregar, editar, ordenar o quitar botones. Usa el enlace de la app (`waze://`, `spotify://`), `tel:` para llamar o `shortcuts://run-shortcut?name=Nombre` para un atajo.
- **Destinos:** Casa, UPEC, etc.
- **Auto:** rendimiento en km por galón, odómetro e intervalo de mantenimiento.

Los atajos **Modo Auto** y **Salir del auto** deben existir en la app Atajos con esos nombres exactos.

Para cambiar el código, edita `index.html` en GitHub. Si cambias algo, sube también el número de `CACHE` en `sw.js` (v1 → v2) para que el iPad tome la versión nueva.
