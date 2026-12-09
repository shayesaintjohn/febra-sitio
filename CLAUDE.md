# CLAUDE.md — guía para trabajar en el sitio de FEBRA

Sitio estático (HTML + CSS + JS sin dependencias) que replica exactamente el sitio original hecho en
Base44/React. Lee README.md para la estructura general. Responde al equipo en español.

## Reglas

- **No editar `assets/css/app.css`.** Es el Tailwind compilado del original y solo contiene las clases
  que el sitio ya usaba. Si un cambio necesita una clase de Tailwind que no exista ahí (por ejemplo
  `bg-emerald-700`), escribe el CSS equivalente en `assets/css/febra.css`. Verifica con
  `grep -F '.nombre-de-clase' assets/css/app.css` (escapando `/`, `:`, `[`).
- Colores de marca: variables CSS de `app.css` (`--primary` = amarillo FEBRA, fondos `zinc-950/900`).
  Usa `bg-primary`, `text-primary`, `border-primary/40`, etc.
- Las páginas comparten encabezado, pie y plantillas (`#febra-templates` al final del `<body>`). Un
  cambio en el menú o en el pie debe repetirse en **todas** las páginas, incluidas las de `producto/`
  (rutas con `../`). Hazlo con un script o reemplazo masivo y revisa con `grep` que quedó en todas.
- Texto visible nuevo o modificado: actualiza también las traducciones en `assets/i18n/{en,zh,it,pt,fr}.js`
  (clave = texto en español exacto, con espacios normalizados). Si no existe traducción, el texto
  se queda en español en ese idioma. Todo el sitio está traducido a los 6 idiomas: mantenlo así.
  - Números variables: usa `{n}` en la clave ("{n} productos": "{n} products").
  - Titulares con parte resaltada (`Texto <span class="text-primary">resaltado</span>`) van en
    `compuestos`: clave "Texto [resaltado]" (con `|` si hay `<br>`), valor = partes en orden.
  - Títulos de pestaña "Nombre | FEBRA" se traducen solos si "Nombre" está en `textos`.
  - Los textos que generan los scripts (catálogos, asistente, formularios) también pasan por el
    diccionario; las respuestas del asistente están en `site.js` (BOT) con los 6 idiomas.
- `data-*` que usa `site.js` (no borrarlos): `data-snap`, `data-snap-go`, `data-snap-tpl`, `data-state`,
  `data-acc`, `data-acc-open`, `data-rv`, `data-dd`, `data-lang-*`, `data-assistant-*`, `data-mmenu-*`,
  `data-open`, `data-scroll`, `data-login`, `data-form`, `data-catalog`, `data-leaflet-map`, `data-map-fly`.
- Componentes con estados (slider de portada, línea de tiempo de Historia, pestañas de Soporte y
  Dónde comprar): el estado 0 está en la página y los demás en `<template data-snap-tpl="NOMBRE"
  data-state="N">`. Para cambiar el texto de una diapositiva/pestaña, edita la plantilla correspondiente.
- Productos del catálogo en línea: `data/productos.js`. Un producto nuevo necesita además su ficha en
  `producto/<slug>.html` (copia una existente) y su línea en `sitemap.xml`. Imágenes en `assets/img/` (WebP).
- Formularios: `enviar.php` (correo) y `config.js > formEndpoint`.

## Probar

```bash
python3 -m http.server 8000          # sitio en http://localhost:8000
php -S localhost:8001                # para probar enviar.php
```

Después de cada cambio revisa la página en escritorio (1440 px) y móvil (390 px), y en al menos un
idioma distinto del español (selector de idioma del encabezado).
