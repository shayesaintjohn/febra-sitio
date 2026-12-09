# FEBRA — sitio web estático (www.grupofebra.com)

Réplica exacta del sitio que vivía en Base44, convertida en HTML/CSS/JS estático: sin React, sin
rastreadores, sin dependencias de la plataforma. Se sube tal cual a cualquier hosting.

## Publicar

1. Sube **todo el contenido** de esta carpeta (incluido el archivo oculto `.htaccess`) a la raíz
   pública del hosting (`public_html/` en cPanel/Hostinger).
2. Si el dominio hoy apunta a la página con el iframe de Base44, reemplaza ese `index.html` por el de aquí.
3. Revisa `assets/js/config.js` (teléfonos, correo, a dónde llegan los formularios).

Para verlo en tu computadora antes de subirlo:

```bash
python3 -m http.server 8000
```

y abre http://localhost:8000

## Estructura

```
index.html, nosotros.html, historia.html, ...   páginas (12)
producto/*.html                                  fichas de cada producto (50)
assets/css/app.css        estilos originales (Tailwind compilado) — no editar a mano
assets/css/febra.css      ajustes y estilos nuevos — aquí van los cambios de diseño
assets/js/config.js       ← CONFIGURACIÓN (WhatsApp, correo, formularios, login)
assets/js/site.js         menús, slider, pestañas, idiomas, asistente, formularios, mapa
assets/js/catalogo.js     catálogo en línea y fichas de producto (filtros, búsqueda, modales)
assets/i18n/*.js          traducciones (en, zh, it, pt, fr) — "texto en español": "traducción"
assets/img/               imágenes (optimizadas a WebP, mismas dimensiones que el original)
assets/vendor/leaflet/    mapa interactivo de "Dónde comprar"
data/productos.js         productos y categorías del catálogo en línea  ← editar productos aquí
data/fichas.js            productos de "Fichas de producto"
enviar.php                recibe los formularios y los envía por correo
.htaccess                 redirige las URL antiguas (/Catalog, /ProductDetail?id=...) a las nuevas
sitemap.xml, robots.txt   SEO
```

## Cómo funciona lo que antes hacía React

| Elemento | Cómo está hecho ahora |
|---|---|
| Menús desplegables | HTML dentro del encabezado, se muestran con CSS al pasar el mouse |
| Slider, línea de tiempo, pestañas | Cada estado del original se guardó como `<template>`; los botones con `data-snap-go="N"` muestran el estado N |
| Preguntas frecuentes | Cada respuesta abierta está en un `<template data-acc-open>` |
| Menú móvil, selector de idioma, asistente | Plantillas al final de cada página (`#febra-templates`) |
| Idiomas | El HTML está en español; `assets/i18n/<idioma>.js` traduce al vuelo todo el sitio (páginas, catálogos, fichas, modales, formularios y asistente). Se recuerda la elección del visitante |
| Catálogos | Se generan desde `data/productos.js` y `data/fichas.js` con las mismas clases del original |
| Animaciones de entrada | Atributo `data-rv` (posición inicial) + `site.js` |
| Formularios | `enviar.php` → correo. Sin PHP: WhatsApp (ver `config.js`) |
| Asistente FEBRA | Antes usaba la IA de Base44. Ahora responde con mensajes predefinidos y deriva a WhatsApp. Se puede conectar una IA propia en `config.js` (`assistantEndpoint`) |
| "Ingresar" / "Mis órdenes" | Siguen apuntando al acceso de Base44 (`loginUrl` en `config.js`) |

## Qué se eliminó

- Del archivo guardado del editor de Base44: Google Tag Manager / Google Ads, Meta (Facebook)
  Pixel, TikTok Pixel, Microsoft Clarity, Bing Ads, X/Twitter Ads, LinkedIn Insight, The Trade
  Desk, Magellan pixel, métricas de Stripe y el propio editor.
- De la app publicada: la analítica de Base44 (registro de cada página visitada), las cookies de
  rastreo de visitantes/referidos, el SDK de Base44 y todo el código de React (≈1.2 MB).

Se conservan solo servicios con una función visible: WhatsApp, Google Maps (mapa de contacto y
mosaicos del mapa interactivo) y el flipbook de Publuu (catálogo 2026).

## Detalles del sitio original que se replicaron tal cual (posibles mejoras)

1. **Menú móvil sin texto**: las secciones del menú en celular muestran solo íconos.
2. **"Solicitar información" en Descargas** no hace nada al darle clic.
3. **Filtros por enlace que no filtran**: "Zona hidráulica y neumática" y "Power tools" en el menú
   Productos, y el botón del slider "Ver zona hidráulica", abren el catálogo sin filtrar.
4. **Orden del catálogo inestable** en el original (productos sin campo "orden"); aquí quedó fijo.
5. **SKU duplicado**: FB-84040 aparece en dos productos distintos.
6. ~~Textos sin traducir en otros idiomas~~ — **corregido**: ahora todo el sitio se traduce a los 6 idiomas.
7. **Dos listas de productos distintas**: el catálogo en línea (50 productos) y "Fichas de
   producto" (41, con datos propios). Conviene unificarlas.
8. La portada dice "+500 SKUs" y el catálogo en línea tiene 50 productos.
9. Botones "Agregar" del catálogo deshabilitados (todos los productos son "Cotizar").
