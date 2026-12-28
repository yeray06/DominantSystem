# SEO de Dominant System — qué se ha hecho y qué falta

Documento de referencia del trabajo de SEO técnico y on-page sobre la web
(`dominant.es`). Complementa a `MEJORAS.md` (rediseño anterior). El stack sigue
siendo **HTML5 + CSS3 + JS puro, sin frameworks ni build step**; despliegue en
Cloudflare Pages / Netlify con `_headers`.

> Punto de partida: el rediseño ya dejó una base de SEO muy sólida (metas y
> canonical únicos, Open Graph/Twitter, JSON-LD de LocalBusiness/WebSite/FAQ/
> BlogPosting/Breadcrumb, legales en `noindex,follow`, CSP estricta, imágenes en
> WebP). Este trabajo **amplía y pule** esa base sin romperla ni duplicarla.

---

## 1. SEO técnico, rastreo e indexación

- **`sitemap.xml` ampliado y al día.** Incluye las páginas nuevas (`zonas.html`
  y dos artículos nuevos) y conserva solo URLs indexables (las legales siguen
  fuera, porque llevan `noindex`). `lastmod` real por página.
- **`robots.txt`** reescrito: `Allow: /`, apunta al sitemap y documenta por qué
  las legales NO se bloquean por robots (si se bloquearan, Google no podría leer
  su `noindex`). Coherente con el sitemap.
- **`_redirects` nuevo** (Netlify / Cloudflare Pages): fuerza una sola versión
  canónica redirigiendo `www.dominant.es` → `dominant.es` (301), apex sin www.
  HTTPS lo fuerzan la plataforma + HSTS + `upgrade-insecure-requests` (ya en
  `_headers`). **Acción de Yeray:** en Cloudflare Pages conviene además crear una
  *Redirect Rule* de `www` a apex en el panel (ver comentarios del archivo); en
  Netlify, fijar el dominio principal en el panel.
- **Canonical absoluto y único** en todas las páginas (ya estaba; verificado y
  mantenido en las nuevas).
- **`llms.txt` nuevo** en la raíz (estándar emergente para que ChatGPT,
  Perplexity, Claude, etc. entiendan y citen el sitio): resumen honesto del
  negocio, zona de trabajo, contacto y lista de páginas y artículos con su URL y
  descripción.
- **Sin index bloat**: legales en `noindex,follow` (se conserva). Las páginas
  nuevas son de alto valor, no relleno.

## 2. Rendimiento / Core Web Vitals

- **`defer` en `main.js` y `cookies.js` en las 16 páginas** (antes sin `defer`).
  Reduce el trabajo en el hilo principal durante la carga (mejor INP).
  `cal.js` ya iba con `defer`.
- **Imágenes re-optimizadas** con reducción de peso importante en los *fallback*
  PNG (se sirven a navegadores sin WebP; el WebP ya existía y no se tocó):
  - `assets/proyectos/gymaccess.png`: 682 KB → 168 KB
  - `assets/proyectos/yel3d.png`: 461 KB → 143 KB
  - `assets/proyectos/tu-web.png`: 153 KB → 113 KB
  - `assets/og-image.png`: 52 KB → 32 KB
  (Total ~870 KB menos. Cuantización de paleta; verificado que no degrada.)
- **LCP:** el hero no tiene imagen (fondo CSS + ruido SVG en `data:`), así que el
  elemento LCP es el `<h1>`, que es texto y no necesita preload. No hay recurso
  de imagen que bloquee el LCP.
- **CLS:** todas las imágenes llevan `width`/`height` y `aspect-ratio`; la fuente
  va con `display=swap`. No se introdujeron saltos de layout.
- Todas las imágenes no críticas ya iban con `loading="lazy"` y `decoding="async"`.

## 3. Datos estructurados (JSON-LD)

Todos los bloques validados (parsean como JSON correcto): **21 bloques, 0 inválidos.**

- **Portada (`index.html`)**: se consolidó en un `@graph` enlazado por `@id`:
  - `ProfessionalService` + `LocalBusiness` con `address` (PostalAddress con la
    dirección de Alpedrete que ya figura en las páginas legales), `areaServed`
    ampliado a 13 municipios + `Sierra de Madrid`, `hasOfferCatalog` con los
    5 servicios, `founder`, `logo`, `telephone`, `email`, `priceRange`, `sameAs`.
  - `Person` (Yeray Sánchez) enlazado como `founder`/`worksFor`.
  - `WebSite` y `WebPage`.
  - `FAQPage` con 5 preguntas reales, que **coinciden** con la sección FAQ
    visible nueva de la portada (requisito de Google).
- **`zonas.html` (nueva)**: `Service` con `areaServed` por municipios +
  `BreadcrumbList`.
- **`precios.html`, `sobre-mi.html`, `blog.html`**: se añadió `BreadcrumbList`
  (antes solo lo tenían los artículos). `precios` conserva su `FAQPage`;
  `sobre-mi` su `ProfilePage`/`Person`; `blog` su `Blog`.
- **Artículos del blog**: `BlogPosting` (con `datePublished`/`dateModified`) +
  `BreadcrumbList`. Los dos artículos nuevos siguen el mismo patrón. El listado
  `Blog` de `blog.html` se actualizó con los dos posts nuevos.
- **NO se añadió `Review` ni `aggregateRating`**: no hay reseñas verificadas en la
  web. Inventarlas sería contra las directrices de Google y deshonesto. Ver §6.

## 4. On-page

- **Títulos y meta descriptions**: únicos en las 16 páginas (verificado: 0
  duplicados). Se acortaron los que superaban los límites recomendados; ahora
  **todos los `<title>` ≤ 62 car. y todas las descriptions ≤ 160 car.**, con
  intención de búsqueda local y la marca al final donde cabe.
- **Jerarquía de encabezados**: un solo `<h1>` por página (verificado en las 16).
  H2/H3 lógicos con palabras clave naturales ("diseño web en [pueblo]",
  "cuánto cuesta", "aparecer en Google Maps"), sin *keyword stuffing*.
- **`alt` descriptivos** en todas las imágenes (se mantuvieron los existentes y
  los nuevos describen el contenido).
- **Anclas internas descriptivas** (nada de "clic aquí"): "Diseño web en
  Alpedrete", "cómo aparecer en Google Maps siendo un negocio local", etc.

## 5. Enlazado interno (cluster / hub)

- **Nueva página hub `zonas.html`** enlazada desde el menú (escritorio y móvil) y
  desde la columna "Zonas" del footer en todas las páginas, con anclas tipo
  "Diseño web en Alpedrete / Collado Villalba / Guadarrama".
- La portada enlaza ahora a los **4** artículos del blog (antes 3) y a la nueva
  sección FAQ interna.
- Los artículos enlazan entre sí y a `precios`/`contacto`:
  - El artículo de SEO local enlaza al nuevo de Google Maps (y viceversa).
  - El nuevo de restaurantes enlaza a SEO local, a "señales de que tu web pierde
    clientes" y al de Google Maps.
  - Se actualizaron los bloques "Sigue leyendo" para incluir los posts nuevos.
- `zonas.html` enlaza a `precios`, `sobre-mi`, `blog` y a la guía de SEO local.

## 6. Contenido local nuevo (sin inventar datos)

- **`zonas.html`** — "Diseño web en la Sierra de Madrid, pueblo a pueblo":
  lista las zonas servidas (Alpedrete, Collado Villalba, Guadarrama, Galapagar,
  Moralzarzal, Torrelodones, Las Rozas, El Escorial y resto de la Sierra), con
  enfoque de intención local y CTAs a contacto. `title`/`description`/canonical/
  OG/JSON-LD propios; entra en sitemap y en el enlazado interno.
- **`blog/aparecer-en-google-maps-negocio-local.html`** — guía paso a paso de
  Google Business Profile, categoría, NAP y reseñas. Útil y accionable; apoya la
  parte off-site de Yeray (§ "Lo que debe hacer Yeray").
- **`blog/que-debe-tener-web-restaurante-local.html`** — qué necesita la web de
  un restaurante/bar local (carta, reservas, ubicación, fotos, SEO local).
- Los 4 artículos previos ya estaban bien estructurados (intro, H2/H3, listas,
  CTA, enlazado); se reforzó su enlazado interno y se ajustaron títulos/metas.
- **Coherencia NAP**: nombre "Dominant System" / "Yeray Sánchez Roldán",
  Alpedrete y teléfono `+34 644 97 05 03` idénticos en la web y en el JSON-LD.
- **No se publicaron testimonios ni cifras inventadas.** El testimonio de "Eva
  María · YEL3D" de la portada sigue con el aviso del rediseño anterior pendiente
  de que Yeray confirme o retire (ver §8).

## 7. Seguridad / cabeceras

- **No se tocó la CSP endurecida.** El JSON-LD inline (`<script
  type="application/ld+json">`) son **datos**, no se ejecutan, así que `script-src
  'self'` NO los bloquea; se verificó sirviendo en local con la CSP de producción
  aplicada y **0 violaciones de CSP** en consola en las 16 páginas. **No hizo
  falta añadir hashes ni abrir `unsafe-inline`.**
- Todo el JS nuevo sigue en archivos `.js` servidos desde `'self'`.

## 8. Verificación realizada (ejecutada de verdad)

- **Chromium headless (Playwright)** sobre las **16 páginas** a **1366×768** y
  **375px**, aplicando la **CSP de producción** mediante interceptación de
  cabeceras. Resultado: **0 errores de JavaScript y 0 violaciones de CSP.**
  (Los únicos errores de red son Google Fonts, bloqueado por el proxy del
  entorno de pruebas; en producción carga con normalidad — igual que en el
  rediseño.) Capturas generadas en todos los casos.
- **JSON-LD**: 21 bloques parseados, **0 inválidos**.
- **Enlaces internos**: rastreo de todos los `href` locales (incluidas anclas
  `#id`): **0 enlaces rotos** en las 16 páginas.
- **Títulos y descriptions**: listados y comprobados: **0 duplicados**, todos
  dentro de longitud.
- **Pesos de imagen** medidos antes/después (ver §2).

---

## LO QUE DEBE HACER YERAY FUERA DE LA WEB

El mayor factor del SEO local **no está en el código**. En los estudios del
sector, la señal de mayor peso del pack local (el mapa de 3 resultados) es la
**ficha de Google Business Profile + reseñas + NAP consistente**, por delante de
los enlaces y del contenido on-page (del orden del **~30-35 %** del peso total).
La web ya está impecable en lo técnico; lo que falta depende de Yeray:

1. **Crear / reclamar la ficha de Google Business Profile** (google.com/business)
   y **verificarla**. Es gratis y es el paso nº 1.
2. **Elegir bien la categoría primaria** (p. ej. "Diseñador de páginas web" /
   "Servicio de diseño de sitios web"), no una genérica. Añadir categorías
   secundarias si procede.
3. **Completar la ficha al 100 %**: nombre exacto, zona de servicio (los pueblos
   de la Sierra), horario, teléfono, **enlace a dominant.es**, descripción y
   fotos reales (trabajos, pantallazos de webs, retrato).
4. **Pedir reseñas y responderlas todas.** Es lo que más mueve la aguja frente a
   la competencia local, que ya tiene reseñas. Pide reseña a cada cliente
   contento (hay enlace directo desde la ficha) y responde con educación también
   a las negativas. **Nunca comprar reseñas falsas.**
5. **NAP idéntico en todas partes.** Que el nombre, la dirección y el teléfono
   sean EXACTAMENTE iguales en la ficha, en la web y en cualquier directorio.
   Cualquier variación resta.
6. **Alta en directorios locales y de nicho**: Páginas Amarillas, Bing Places,
   Apple Business Connect, directorios de autónomos/pymes de la Sierra, cámara de
   comercio local, etc. Siempre con el mismo NAP.
7. **Publicar posts en la ficha** (novedades, trabajos, ofertas) cada pocas
   semanas para mantenerla activa.
8. **Conseguir menciones/enlaces locales** (prensa local, asociaciones de
   comerciantes, colaboraciones) — ayuda a la autoridad local.

> Hay un artículo en la propia web que explica esto a los clientes y refuerza la
> autoridad temática: `blog/aparecer-en-google-maps-negocio-local.html`.

---

## DATOS QUE FALTAN PARA COMPLETAR EL SEO / JSON-LD

Rellenar estos datos cuando estén confirmados mejora los resultados enriquecidos.
**No se inventó ninguno.**

1. **Dirección pública exacta.** En las páginas legales figura "Calle de las
   Artes, Nº 12, Alpedrete, Madrid, España" y se usó esa dirección en el
   `PostalAddress` del `LocalBusiness`. **Confirma que es la dirección real que
   quieres mostrar públicamente como ubicación del negocio** (parece una
   dirección genérica/de ejemplo). Si no quieres mostrar dirección exacta porque
   trabajas sin local de cara al público, se puede cambiar a `ServiceArea`
   business (quitar `streetAddress` y dejar solo `areaServed`) — dímelo.
   Falta también el **código postal** (`postalCode`), que no está en la web.
2. **NIF.** Intencionadamente fuera del JSON-LD (las legales dicen que se facilita
   a clientes/autoridades cuando se requiera). No se necesita para SEO.
3. **Teléfono público.** Se usó `+34 644 97 05 03` (tomado del botón de WhatsApp
   y de las legales). Confirma que es el que quieres mostrar públicamente.
4. **Redes sociales reales.** En `sameAs` están LinkedIn y YouTube (los que ya
   figuran en la web). Si tienes Instagram, Facebook o un perfil de Google
   Business, añádelos a `sameAs` en el `@graph` de `index.html` para reforzar la
   entidad.
5. **Fechas reales del blog.** Los 4 artículos previos conservan fechas de junio
   2026 (`datePublished`/`dateModified`). Los 2 nuevos van con 2026-12-28.
   Ajusta `dateModified` cuando edites un artículo: Google valora el contenido
   fresco.
6. **Coordenadas (`geo`) de la ficha.** No se añadieron porque no hay una
   ubicación pública confirmada. Si decides mostrar dirección, podemos añadir
   `geo` con lat/long para reforzar el LocalBusiness.
7. **Testimonio de la portada (Eva María · YEL3D).** Sigue pendiente de que
   confirmes que la cita y el nombre son reales y que tienes permiso. Mientras
   tanto NO se ha creado schema de `Review`/`aggregateRating`. Cuando tengas
   reseñas verificadas, se puede añadir el schema correspondiente.
