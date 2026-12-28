# Mejoras de la web — rama `feat/rediseno-web`

Resumen de los cambios hechos sobre la web de Dominant System. El stack se
mantiene: **HTML5 + CSS3 + JavaScript puro, sin frameworks ni build step**. El
despliegue sigue siendo "push y listo" (Cloudflare Pages / Netlify con `_headers`).

> Punto de partida: la web ya estaba muy bien construida (diseño cuidado,
> animaciones, menú móvil, banner de cookies RGPD, datos estructurados,
> accesibilidad). El trabajo ha sido **endurecer y pulir**, no rehacer. Por eso
> los cambios son quirúrgicos: mejoran rendimiento, SEO, seguridad y detalle sin
> arriesgar regresiones en una web en producción.

## Rendimiento

- **Fuente Inter sin bloquear el render.** Antes se cargaba con
  `@import url(...)` dentro de `assets/styles.css`. Eso encadena peticiones (el
  navegador descarga el CSS → lo parsea → recién entonces pide la fuente), lo que
  retrasa el primer render. Ahora la fuente se carga desde el `<head>` de cada
  página con `preconnect` + `<link rel="stylesheet">` (con `display=swap`), que es
  el patrón recomendado por Lighthouse.
- **`preconnect` a Cal.com solo en `index.html`** (la única página que incrusta el
  calendario). Se quitó de las demás para no disparar el aviso de Lighthouse
  "preconnect a origen no usado".
- **`theme-color`** añadido para la barra del navegador en móvil.
- **Cabeceras de caché** en `_headers`: imágenes/fuentes/SVG con caché larga
  (`immutable`), CSS/JS revalidados, HTML siempre revalidado.
- Las imágenes ya estaban en WebP con `width`/`height`, `loading=lazy` (salvo las
  críticas) y `decoding=async`; no hacía falta tocarlas. **No se pudo re-optimizar
  con `cwebp`**: no está instalado en el entorno y la descarga de binarios estaba
  bloqueada (ver "Qué NO se pudo hacer").

## SEO

- **Páginas legales con `noindex, follow`** (privacidad, cookies, términos, aviso
  legal). Son contenido fino y casi de plantilla: no deben competir en búsquedas,
  pero sí transmitir enlace interno. Coherentemente, **se retiraron del
  `sitemap.xml`** para no dar señales contradictorias (sitemap = "indéxame").
- **`sitemap.xml` actualizado**: solo URLs indexables y `lastmod` al día.
- **Datos estructurados (JSON-LD) ampliados**:
  - Portada: nuevo bloque `WebSite`; y en `LocalBusiness` se añadieron
    `telephone`, `logo`, `image` y `priceRange`.
  - Artículos del blog: `BreadcrumbList` (Inicio › Blog › Artículo).
  - Todos los bloques JSON-LD se validaron (parsean correctamente).
- Títulos, meta descriptions, canonical y Open Graph/Twitter ya eran únicos por
  página y correctos; se conservaron.

## Seguridad (`_headers`)

- **CSP sin `'unsafe-inline'` en `script-src`.** El único script en línea que
  quedaba era el *bootstrap* de Cal.com en `index.html`; se movió a
  `assets/cal.js` (cargado con `defer`). Ahora la política de scripts es estricta:
  solo `'self'` + los orígenes de Cal.com. Los bloques
  `<script type="application/ld+json">` son **datos**, no se ejecutan, así que la
  CSP de scripts no los afecta.
  - Nota: `style-src` sí mantiene `'unsafe-inline'`, porque Cal.com y Google Fonts
    inyectan estilos en línea que no se pueden evitar en un sitio estático (no hay
    servidor para generar nonces/hashes). Se acota a esos orígenes.
- `img-src` y `font-src` acotados (antes `img-src https:` permitía cualquier
  host). Se añadió `upgrade-insecure-requests` y `Cross-Origin-Opener-Policy`.
- `Permissions-Policy` ampliada con `browsing-topics=()` e `interest-cohort=()`.
- HSTS con `preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy` y `frame-ancestors 'none'` ya estaban y se conservan.

## Diseño / detalle

- `font-feature-settings` de Inter y `-moz-osx-font-smoothing` para una
  tipografía más limpia.
- `::selection` con el azul de marca.
- `font-variant-numeric: tabular-nums` en reloj, precios y contadores (las cifras
  no "bailan" al cambiar).
- `scroll-margin-top` en los anclas para que el salto a `#seccion` no quede tapado
  por la barra fija, también sin JavaScript.
- Se respetó por completo la identidad visual (azul de acento `#2563eb`,
  no naranja) y todas las animaciones y el menú móvil existentes.

## Qué debe revisar/rellenar Yeray

1. **Testimonio de la portada.** En `index.html`, dentro del panel del hero, hay
   un testimonio atribuido a *"Eva María · YEL3D"* con una cita y "5★". Dejé un
   comentario HTML junto a él: **confirma que la cita y el nombre son reales y que
   tienes permiso para publicarlos**. Si no, sustitúyelo por un testimonio
   verificado o retíralo. (El proyecto YEL3D sí es real y tiene enlace; lo que hay
   que verificar es la reseña concreta.)
2. **Teléfono en los datos estructurados.** Añadí `"telephone": "+34644970503"`
   en el `LocalBusiness` de la portada, tomado del botón de WhatsApp existente.
   Comprueba que es el número correcto para mostrar públicamente.
3. **Fechas del blog / `lastmod`.** Las fechas de los artículos (junio 2026) se
   conservaron tal cual estaban. Ajústalas si publicas o actualizas contenido.

## Cómo desplegar

El flujo no cambia:

1. Revisa la rama `feat/rediseno-web` (haz `git diff main` para ver todo).
2. Fusiónala a `main` (o abre PR y fúsionalo).
3. Haz `push` a tu repositorio de GitHub. Cloudflare Pages / Netlify desplegará
   solo. El archivo `_headers` se aplica automáticamente en ambos.

Tras desplegar, conviene pasar **Lighthouse** sobre la URL real (la fuente no se
podía cargar en el entorno de pruebas por restricciones de red, así que el 100 de
rendimiento hay que confirmarlo en producción) y revisar la CSP en la consola del
navegador: si algún recurso quedara bloqueado, aparecería como violación de CSP.

## Verificación hecha

- Las 13 páginas (`.html`) se sirvieron en local y se abrieron con Chromium
  headless a **1366×768 (escritorio)** y **375px (móvil)**. Capturas en todas.
- **Sin errores de JavaScript** en consola en ninguna página ni viewport (el único
  error en local es la fuente de Google bloqueada por el proxy del entorno, que en
  producción carga con normalidad).
- **Todos los enlaces internos** (nav, footer, cuerpo) resuelven a archivos
  existentes: 0 enlaces rotos.
- **Todos los bloques JSON-LD** parsean correctamente.
- Etiquetas `<script>` balanceadas en todos los archivos.
