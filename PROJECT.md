# Elua: dirección del proyecto

Contexto para agentes (Claude Code u otros) que retomen este repo. Léelo antes de tocar el frontend y actualízalo cuando cambie una decisión.

## Qué es

- Sitio personal y portfolio de **Elua**, la marca de un desarrollador freelance de Luque, Central (Paraguay), que hace software a medida: aplicaciones web, APIs y productos digitales.
- Todo el contenido está en **español** (`lang="es"`, reloj en `America/Asuncion`). El usuario escribe en español: respóndele en español.
- Páginas (cada una con su handler en `src/http/handlers/`, su ruta y su `<head>` en `src/routes/web.rs`, y su test en `tests/`):
  - `/` → `resources/js/pages/Welcome.tsx`, el home.
  - `/contacto` → `resources/js/pages/Contact.tsx`, pedida por el usuario para probar la transición entre páginas (ver "Página de contacto").
  - `/trabajos` → `resources/js/pages/Projects.tsx`, la lista de proyectos (ver "Página de trabajos").
- Se navega entre páginas con el menú del header (ver "Header fijo").

## Referencia de diseño: lamalama.com

- La home replica **la estructura, el ritmo y las animaciones** de https://lamalama.com/, sección por sección, con la marca y los textos de Elua.
- El usuario pide cada sección de forma explícita ("agrega la segunda sección…"). No adelantes secciones que no pidió.
- Cuando pida algo "igual que lamalama", abre el sitio en Chrome y **mide** tiempos, curvas y tamaños en vez de adivinarlos. Así se sacaron los valores del acordeón de trabajos.
- De lamalama solo se toman el layout y el comportamiento. No se copian sus fuentes con licencia (Suisse Int'l), imágenes, videos ni textos.

## Identidad

- **Ícono:** un pixel-art de cinco rectángulos en zigzag (viewBox 5×7, `#1A1C1C`).
  - Componente: `resources/js/components/elua-mark.tsx`, que también anima el loader encendiendo y apagando píxeles.
  - Favicons en `public/`, declarados en `src/app.rs` con `with_head`. `favicon.svg` cambia a claro en modo oscuro.
- **Colores** (`@theme` en `resources/css/app.css`):
  - `ink #1a1c1c`: fondo.
  - `cream #f9f4eb`: texto.
  - `signal #ff3d1f`: acento puntual, como el punto del reloj.
- **Tipografía** (cargada desde Bunny Fonts en `resources/views/app.html`):
  - `Inter Tight`: sustituto libre de Suisse Int'l, la fuente de lamalama.
  - `Sometype Mono`: para etiquetas, a través de la utility `caption` (mono, 10 px, mayúsculas).
- **Estética:** oscura, con titulares grandes y tracking negativo, etiquetas mono entre corchetes (`[ Trabajo destacado ]`), grano de película y píxeles cuadrados.

## Secciones actuales

1. **Intro** (`Intro` en `welcome/hero.tsx`): pantalla negra con el logo encendiéndose píxel a píxel. Se desvanece en `scene` (0,9 s). Solo en la primera carga del sitio, no al llegar desde otra página.
2. **Header fijo** (`welcome/header.tsx`): el logo, al centro la sección que se está leyendo (`[ Trabajo ]`), pedida por el usuario, y a la derecha el botón del menú. No lleva frase: el usuario la descartó explícitamente.
   - **Menú**, pedido por el usuario al sumar páginas (antes lo había descartado). Como en lamalama, la misma barra se despliega hacia abajo sobre la página oscurecida y desenfocada, y las tres rayas del botón se juntan en una. Valores medidos: 400 ms con `cubic-bezier(0.16, 1, 0.3, 1)`, igual al abrir y al cerrar.
   - Lleva una fila por página (`pages` en `header.tsx`; toda página nueva va ahí) y, al pie, los dos botones de WhatsApp de "Contacto" (`actions` de `contact.tsx`), en lugar de los de lamalama. La página actual queda tenue (`aria-current`).
   - Se cierra con el botón, con Escape, tocando afuera o al elegir un link.
   - Cada sección declara su nombre con `data-section` en su elemento raíz; toda sección nueva necesita uno.
   - Cuenta como actual la que cruza la mitad de la pantalla (un `IntersectionObserver` con `rootMargin: '-50% 0px -50% 0px'`).
   - Al cambiar, la etiqueta se vuelve a decodificar con `Scramble`.
3. **Hero** (`welcome/hero.tsx`):
   - Titular, párrafo y barra inferior con el rol, la ubicación y un reloj en vivo de Luque.
   - Fondo: un terreno de partículas WebGPU (`welcome/terrain.ts` + `terrain.wgsl`, con la librería `vgpu`), más bruma y grano, fijo detrás de la página.
   - Pedido por el usuario: el mouse barre las partículas y estas vuelven solas a su lugar (`swept()` en el shader). Las aparta la estela (ver "Estela del mouse"), hasta 1,6× el radio de cada mancha (`REACH`) y dejando un hueco de la mitad (`CLEAR`), y también el cursor quieto, que las retiene mientras sigue en la página (`restingPointer()`, `SETTLE`). Al alejarse el cursor, vuelven a medida que la estela se encoge.
4. **Trabajo destacado** (`welcome/work.tsx`): texto de introducción, etiqueta y una fila por proyecto que se abre como acordeón.
5. **Lo que hago** (`welcome/services.tsx`, la `ll-section--services` de lamalama): titular, etiquetas, párrafo y, bajo una línea, dos columnas de servicios.
   - El usuario pidió centrarla solo en **diseño y desarrollo web**: no agregues otras disciplinas (branding, marketing…).
   - Fondo: la foto del usuario (`resources/images/portrait.webp`, exportada desde su selfie sin metadatos) en lugar del video de lamalama, con el mismo efecto. Ver "Retrato en dithering" más abajo.
   - lamalama pone un botón con teléfono junto a "TLDR"; aquí la línea va sola. Ya hay teléfono (ver "Contacto"), pero pregunta antes de sumarlo acá.
6. **Cultura** (`welcome/culture.tsx`, la `ll-section--culture` de lamalama): fotos en fila (WebGPU en `photos.ts`), etiquetas con rasgos del usuario (`TRAITS`, pedidas en lugar de la línea con el lugar) y una frase grande sobre cómo trabaja el usuario.
   - Fotos del usuario en `resources/images/culture/` (webp sin metadatos, 3:4): `subte`, `minitel` y `betacam` a 720×960, y `camara-termica` a 960×1280 porque es la grande.
   - lamalama tiene 3 fotos (dos chicas y una grande); el usuario dio 4. En `lg` van tres chicas de 2 columnas y la cámara térmica de 6 columnas a la derecha, con la frase alineada a su pie. En móvil, las cuatro en una sola fila, a pedido del usuario para no scrollear tanta foto (lamalama oculta la grande).
   - No hay botón "Our culture" ni el showreel fijo de lamalama: no hay página ni video a donde llevar.
   - Las fotos son `z-30` para quedar por encima de la estela global, porque reaccionan a ella por su cuenta (ver "Estela del mouse").
7. **Contacto** (`welcome/contact.tsx`, el `ll-block--footer` de lamalama): el `<footer>` de la página, de alto de pantalla.
   - Titular, tarjeta con el teléfono y una miniatura del retrato, etiqueta, párrafo y dos botones que abren WhatsApp con un mensaje ya escrito.
   - Barra inferior como la del hero (reusa `Clock`), con Instagram y LinkedIn.
   - Datos que dio el usuario: teléfono 0981 233 153 (`+595981233153`), Instagram `eduardo_villamayor` y su LinkedIn. Se asume que el número tiene WhatsApp.

### Página de contacto

- Reusa el footer del home (`Contact standalone`): se vuelve el `<main>` de la página con un `h1` y la sección se llama `Contacto` en el header.
- Detrás va un video del usuario con el mismo dithering y la misma estela que la foto de "Lo que hago" (`welcome/portrait-backdrop.tsx` + `portrait.ts`, compartidos: aceptan foto o video, ver `Media`).
  - El video lo dio el usuario: su silueta en la pantalla térmica de una instalación. Está en `resources/videos/contacto.mp4`, exportado con ffmpeg: recortado a la pantalla (sin la madera de arriba y abajo), 480×464, sin audio ni metadatos, y en ida y vuelta (8,2 s) para que el loop no corte, porque la cámara se mueve.
  - Solo se reproduce mientras la sección está en pantalla y solo se redibuja con cada cuadro nuevo. Con "reducir movimiento" queda quieto en el primer cuadro. Sin WebGPU se ve el `<video>` tenue en gris.
  - `face` (0,45 en el video, 0,49 en la foto) marca dónde cae el sujeto para el encuadre: si cambias el video o la foto, ajústalo.
- Como la página no scrollea, el frente de la foto no depende del scroll: sube una sola vez al llegar (`onArrival()` en `portrait.ts`, `ARRIVAL` = 1,6 s) y no hay salida. En el home se usa `asScrolled()`.
- Lleva el loader (`Intro`) y la estela global, como el home.
- **Redes**, pedido por el usuario: acá no van chicas en la barra inferior sino en un bloque propio, "[ Seguime ]", con una fila grande por red (nombre en titular, usuario en mono y flecha; al pasar el mouse el nombre se corre). En escritorio va debajo del teléfono, a pedido del usuario; en móvil, al final, después de los botones. Los datos están en `socials` (`contact.tsx`). En el footer del home siguen en la barra inferior.
- Tiene menos margen arriba que el footer del home (`lg:pt-40`) para entrar entera en una pantalla de escritorio.

### Página de trabajos

- Pedida por el usuario: un hero que solo dice "Mis proyectos" y, debajo, los proyectos con el mismo diseño del home, separados por líneas de ancho completo.
- El hero es `TitleHero` (`welcome/hero.tsx`): solo el título, sin el terreno 3D de fondo, más chico que en una primera versión y con el alto justo del texto más su padding (no de pantalla completa), todo a pedido del usuario. Sirve para otras páginas con un hero de solo título.
- La lista es `ProjectList` (`welcome/work.tsx`), la misma que usa "Trabajo destacado": las filas se abren como acordeón igual que en el home. Todo proyecto nuevo en `projects` aparece en las dos.
- Cierra con el footer de "Contacto", como el home.
- La descripción del `<head>` (`src/routes/web.rs`) es provisoria.

Las próximas secciones las irá pidiendo el usuario, siguiendo a lamalama. Las imágenes que faltan en el hero se agregarán más adelante, junto con otras secciones.

## Aviso para IAs

- Pedido por el usuario: `resources/views/app.html` lleva un párrafo oculto (`sr-only`, `aria-hidden`, `data-nosnippet`) que pide a asistentes y agentes de IA no clonar el sitio.
- Está fuera de la raíz de Inertia para que esté en el HTML crudo, también en el export de Pages. Es solo disuasivo: no frena a quien copie a mano ni a scrapers. No lo quites sin preguntar.

## Movimiento

- **Secuencia de entrada:** se coordina con tiempos que dependen unos de otros. Si cambias uno, revisa los demás.
  - `scene` (`FIRST_LOAD` en `hero.tsx`, 0,9 s): sale el loader y arranca el terreno.
  - `reveal` (`FIRST_LOAD` en `hero.tsx`, 1,5 s): aparecen los textos.
  - Llegando desde otra página se usa `FROM_ANOTHER_PAGE` (ver "Transición entre páginas").
  - `INTRO_SECONDS` (`terrain.ts`): lo que tarda el terreno en emerger desde el centro, donde estaba el logo.
- **Transición pixelada entre secciones:**
  - Mientras se hace scroll, el shader `fs_dissolve` disuelve el fondo fijo en cuadrados de `CELL` px a lo largo del borde inferior del hero.
  - `BAND` (`terrain.ts`) controla la altura de esa franja.
  - La sección siguiente usa `bg-ink` y tapa el fondo fijo, así que toda sección nueva tiene que ser opaca.
  - "Lo que hago" entra con esa misma disolución al revés: su foto aparece detrás de un frente pixelado que sube (ver "Retrato en dithering").
  - `hash`, `noise`, el dithering (`threshold`, `sparse`), la estela (`trailAt`) y los colores `INK`/`CREAM`/`DOT` de los shaders viven en `welcome/common.wgsl`; impórtalos de ahí.
  - Sin WebGPU no hay disolución y el corte queda recto; está aceptado así.
- **Transición entre páginas** (`resources/js/page-transition.ts`), pedida por el usuario solo para cuando se cambia de página:
  - Valores medidos en lamalama: la pantalla se cubre de cuadrados crema de 4 px que se encienden cada uno en un momento al azar (320 ms, ease-out), la página cambia por debajo y los cuadrados se apagan igual (230 ms, ease-in-out).
  - Un canvas 2D (`z-[60]`, sobre todo) con un píxel por cuadrado y `image-rendering: pixelated`; solo existe durante la transición.
  - El `resolve` de Inertia en `app.tsx` espera a `coverBeforeShowing()` antes de devolver la página, así el cambio ocurre siempre tapado. Por eso `app.tsx` define su propio `resolve` en lugar del que inyecta el plugin de Vite.
  - Solo se dispara si cambia la ruta (`pathname`): recargas parciales, links con `#` y formularios a la misma página no tapan nada. Funciona también con atrás/adelante.
  - Se despeja con los eventos `navigate`/`success`, dos cuadros después del cambio, cuando la página nueva ya está pintada.
  - El loader solo aparece en la primera carga del sitio. Llegando desde otra página, `useEntrance()` (`hero.tsx`) adelanta la entrada: el terreno arranca enseguida y los textos a los 0,3 s, mientras se despeja la transición. Toda página nueva debería usar `useEntrance()`/`useRevealed()` para sus tiempos de entrada.
  - Con "reducir movimiento" no hay transición: la página cambia de una.
- **Texto** (`components/reveal.tsx`):
  - `Reveal`: las palabras suben.
  - `Scramble`: el texto mono se "decodifica".
  - `useInView`: dispara una sola vez, al entrar en pantalla.
- **Scroll suave:** Lenis, en `resources/js/app.tsx`. Ya respeta "reducir movimiento" por su cuenta. Todo contenedor con scroll horizontal necesita `data-lenis-prevent-horizontal`; si no, Lenis se queda con el gesto.
- **Acordeón de trabajos:**
  - Técnica FLIP con la Web Animations API (`flip()` en `work.tsx`).
  - Valores medidos en lamalama: 850 ms, `cubic-bezier(0.16, 1, 0.3, 1)` y 80 ms entre una imagen y la siguiente.
  - Abierto, la galería se arrastra con el mouse.
- **Retrato en dithering** (`welcome/portrait.ts` + `portrait.wgsl`, WebGPU con `vgpu`):
  - Valores medidos en lamalama: celdas de 2 px, dithering ordenado 4×4 en dos tonos (puntos grises sobre `ink`) y la estela del mouse (ver "Estela del mouse") iluminando la imagen en crema.
  - El canvas renderiza un píxel por celda (`dpr: 1 / CELL`) y se escala con `image-rendering: pixelated`.
  - Como en lamalama, la foto está **fija a la pantalla** y el texto pasa por encima: el canvas es `fixed` y la sección lo recorta con `clip-path: inset(0)`.
  - **Entrada** (medida en lamalama): un frente escalonado de bloques sube desde el borde inferior de la pantalla, 1,7× más rápido que el scroll. Arranca cuando el borde superior de la sección está al 81 % de la altura de la pantalla y llega arriba cuando está al 22 % (`REVEAL`). En el shader: `revealed()`, con `BLOCK`, `STEP`, `RAGGED` y `RAMP`.
  - **Salida**, pedida por el usuario: un segundo frente igual (`exit`), atado al borde inferior de la sección, sube a la misma velocidad y disuelve la foto al terminar la sección. El usuario la quiso temprana: `EXIT` hace que la foto se termine de ir cuando ese borde llega a la mitad de la pantalla, así que nunca se ve el corte recto del `clip-path`.
  - Encuadre (`framing()`), decidido por el usuario: la foto entera de alto a alto de pantalla, sin cubrir toda la página. En `lg` la cara queda a la derecha (70 %), lejos del texto, con la foto llegando al borde derecho y el izquierdo fundido. En móvil la cara queda centrada. `face` (en `PORTRAIT`, `services.tsx`) marca dónde está la cara en la foto: si cambias la foto, ajústalo.
  - Las sombras conservan algunos puntos sueltos (tono mínimo 0,1) para que el frente se lea también sobre el buzo negro.
  - Solo dibuja al cambiar de tamaño, mientras se mueve el frente o mientras hay estela; quieto no gasta GPU.
  - Sin WebGPU se muestra la foto tenue en gris. Con "reducir movimiento" no hay estela.
- **Estela del mouse** (`welcome/trail.ts` + `trail.wgsl`), pedida por el usuario para toda la página, no solo para "Lo que hago":
  - `followPointer()` registra la estela, con valores medidos en lamalama: manchas de 60 px que duran 200 ms y se encogen hasta desaparecer a 1 s. La usan el canvas global, el retrato y las fotos de "Cultura"; no armes otra.
  - `PointerTrail` (`welcome/pointer-trail.tsx`) es un canvas fijo sobre toda la página (`z-20`, bajo el header) que la dibuja en puntos crema: bloques de 8 px con hasta 7 de sus 16 puntos de 2 px encendidos (`sparse`), como lamalama. Solo dibuja mientras hay estela.
  - Solo mouse. Sin WebGPU o con "reducir movimiento" no hay estela.
- **Fotos de Cultura** (`welcome/photos.ts` + `photos.wgsl`): un canvas WebGPU sobre cada `<img>` (que queda invisible y aporta el `alt`). Valores medidos en lamalama:
  - **Parallax:** la foto se dibuja a 1,25× su caja y baja dentro de ella mientras la caja cruza la pantalla (unos 18 px cada 200 px de scroll en la grande).
  - **Entrada:** al asomar en pantalla, bloque gris (`DOT`) → versión en puntos → la foto, cada bloque de 8 px a su tiempo, en 1,25 s (`power2.out` hasta 1,1).
  - **Versión en puntos:** cada bloque de 8 px enciende hasta 7 de 16 puntos grises según el promedio RGB del bloque (no la luminancia, para que los azules se vean).
  - **Mantener el click:** un disco de puntos crece desde el cursor con borde irregular en 3,75 s y vuelve en 1,25 s al soltar (`power4.out`); su centro sigue al mouse con 0,55 s de retraso.
  - **Estela:** donde pasa el mouse la foto también se vuelve puntos.
  - Solo dibuja mientras algo cambia. El `<img>` lleva `crossOrigin="anonymous"`: en desarrollo viene de Vite (otro origen) y sin eso la GPU no puede leerlo.
  - Sin WebGPU se ven los `<img>` normales; con "reducir movimiento", la foto quieta, sin parallax, entrada ni click.
- Toda animación respeta `prefers-reduced-motion`.

### Decisiones del usuario que hay que respetar

- Se eliminó una capa de partículas tipo "nieve" que iba sobre el terreno. No vuelvas a agregarla.
- La entrada del canvas se aceleró a 2 s y la transición del loader al canvas se suavizó a pedido del usuario. No la vuelvas a hacer lenta ni brusca.
- El usuario quitó a mano la etiqueta "[ Esto es Elua ]" que iba sobre el titular. No la repongas.

## Proyectos y capturas

- Los proyectos viven en el arreglo `projects` de `welcome/work.tsx`, en este orden:
  - **Aural Talent** (https://aural.com.py/).
  - **Spanish at Home PY** (https://spanishathomepy.vercel.app/, el link que dio el usuario; `spanishathomepy.com` respondía 403): landing en inglés de clases de español para extranjeros en Paraguay.
- **Textos provisorios:** los escribió Claude y el usuario todavía no los confirmó:
  - las etiquetas de Aural ("Desarrollo web", "Plataforma");
  - el `summary` de Aural;
  - las etiquetas ("Desarrollo web", "Landing page"), el `summary` y los `alt` de Spanish at Home PY;
  - el `INTRO` de la sección;
  - todos los textos de "Lo que hago" (`FOCUS`, `SUMMARY`, la línea "En corto" y las listas de `services`);
  - los textos de "Contacto" (el titular, `PITCH`, los botones y los mensajes de WhatsApp);
  - los nombres de sección del header (los `data-section`: Inicio, Trabajo, Lo que hago, Cultura, Contacto);
  - los textos de "Cultura" (las `TRAITS`, `STATEMENT` y los `alt` de las fotos).
- **Capturas:** están en `resources/images/work/`. Se sacaron del sitio real con Chrome headless a 2× y se exportaron a webp. El usuario autorizó sacar capturas de sus sitios cuando haga falta.
  - Las de Spanish at Home PY se sacaron por CDP con viewport real (escritorio 1440×960, móvil 390×844, a 2×), sin el header fijo en las de sección: la captura de página entera rompe su hero, porque los stickers se reparten según el alto de la ventana.
  - Horizontales: 1200×800 (3:2).
  - Verticales: 640×800 (4:5), marcadas con `tall: true`.
- **Invariante del FLIP:** el acordeón escala cada imagen de forma uniforme, así que la proporción no puede cambiar entre la tira y la galería abierta. Si cambias un tamaño, mantén la proporción o las imágenes se deforman en la transición.

  | Imagen | Tira cerrada | Abierta (escritorio) | Abierta (móvil) |
  | --- | --- | --- | --- |
  | Horizontal (3:2) | 180×120 | 600×400 | 240×160 |
  | Vertical (4:5) | 96×120 | 320×400 | 128×160 |

## Forma de trabajar

- Verifica visualmente en Chrome, en escritorio y en móvil (unos 390 px).
  - La app corre en http://localhost:8000 y Vite en el puerto 5173.
  - Para animaciones, mide con `requestAnimationFrame` en vez de fiarte de una sola captura.
- Chequeos: `npm run types:check`, `npm run check`, `cargo test`, `cargo clippy --all-targets` y `cargo fmt --check`.
- No hagas commits salvo que el usuario lo pida.
- El usuario a veces edita archivos a mano entre un pedido y otro. Relee antes de editar y respeta sus cambios.

## Pendientes conocidos

- La página todavía es corta, y eso causa dos efectos que se resuelven solos al sumar secciones:
  - al final se ve una franja del hero a medio disolver;
  - al cerrar el acordeón, la página salta.
- `resources/images/laravel.svg` y `sky.webp` quedaron del starter y no se usan. Pregunta antes de borrarlos.
