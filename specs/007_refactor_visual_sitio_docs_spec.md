# Spec 007 — Refactor Visual del Sitio de Documentación Astro

- **Tarea ID:** `007`
- **Identificador:** `refactor_visual_sitio_docs`
- **Origen:** Prosa (segunda parte del pedido del humano de rediseñar la apariencia del proyecto a partir de la referencia visual `tmp/nueva_referencia_semiotic_ui.html`, enfocada exclusivamente en el sitio de documentación Astro tras el refactor de la librería de la Spec 006)
- **Estado:** `APROBADA`
- **Afecta-UC:** `nuevo`
- **Depends-On**: 006

## 1. Contexto y Objetivo (El POR QUÉ)

La Spec 005 organizó el sitio de documentación en una arquitectura multipágina con navegación lateral persistente, fichas de componentes, guía de instalación y verificación estática. Sin embargo, su capa visual sigue siendo austera y no transmite la identidad editorial neo-brutalista industrial ni la densidad técnica de la referencia visual `tmp/nueva_referencia_semiotic_ui.html`. Una vez que la Spec 006 haya renovado los tokens y los cinco componentes existentes de la librería, esta tarea refactoriza la presentación visual del sitio de documentación (franjas de peligro superior e inferior, cabecera industrial, marco estructural, bloque de identidad en el Sidebar, hero editorial con métricas reales en la portada, encabezados de sección, marcos de espécimen para previews y consolas de código para snippets), preservando íntegramente el esquema de URLs, la navegación, el catálogo dinámico, la accesibilidad y las comprobaciones deterministas establecidas en la Spec 005.

## 2. Actores y Usuarios

- **Desarrollador que consulta la documentación:** evalúa el sistema de diseño, recorre sus fichas de componentes y copia snippets en un sitio visualmente fiel al lenguaje Semiotic Standard, tanto en tema claro como en tema oscuro.
- **Mantenedor de la librería:** incorpora futuros componentes al inventario sin que el rediseño visual rompa la generación automática de fichas ni el verificador estático del sitio.
- **Usuario que navega con teclado o lector de pantalla:** recorre el sitio con el mismo orden de landmarks, enlace de salto y contraste mínimo garantizado.

## 3. Historias de Usuario

- **007-HU-01:** Como desarrollador que evalúa la librería, quiero que el sitio de documentación refleje la estética industrial neo-brutalista de la referencia (franjas de peligro, cabecera técnica, hero con métricas y marcos de espécimen) para percibir de inmediato la identidad visual de Semiotic UI.
- **007-HU-02:** Como desarrollador que consulta una ficha de componente, quiero distinguir claramente cada preview en vivo de su bloque de código en formato consola técnica, sin que el rediseño altere el marcado exacto que voy a copiar.
- **007-HU-03:** Como desarrollador que alterna entre tema claro y oscuro o consulta en pantalla angosta, quiero que toda la estética nueva del sitio siga siendo legible, coherente y navegable sin errores ni recursos externos.

## 4. Definiciones de Dominio (Opcional)

- **Banda de peligro (hazard stripe):** franja horizontal decorativa no enfocable (`aria-hidden="true"`) exclusiva del sitio de documentación, compuesta por un patrón diagonal de líneas alternas de carbón y ámbar con transiciones abruptas (sin difuminado) construido con tokens Tier 2 (`--sm-color-warning` y `--sm-color-warning-fg`) y borde divisorio sólido pesado (`3px`, `--sm-border-width-heavy`). Mantiene la misma altura y el mismo par de alto contraste industrial tanto en tema claro como en tema oscuro.
- **Marco estructural del sitio:** contenedor principal centrado de ancho máximo acotado con bordes laterales sólidos pesados (`3px`, `--sm-border-width-heavy`) que aloja el Layout con sidebar sobre la superficie de lienzo base del tema.
- **Cabecera industrial del sitio:** evolución visual de la cabecera común definida en la Spec 005, con borde inferior sólido pesado (`3px`), que conserva la marca del sistema, su etiqueta técnica de versión y el control para alternar el tema, incorporando un indicador de ubicación/estado de página y un sello tipográfico de identidad.
- **Bloque de identidad del Sidebar:** cabecera compacta ubicada dentro del contenedor de navegación lateral por encima de los dos `SidebarMenu`, con emblema geométrico SVG inline (sin recursos externos), identificador del archivo/versión y estado operativo (`OPERATIONAL`), separada de los menús por un borde sólido.
- **Hero de especificación:** bloque superior de la página "Introduction" compuesto por una fila de etiquetas técnicas de estado/versión, un título principal monoespaciado en mayúsculas de alto impacto, una descripción del sistema y una fila de tres tarjetas `.sm-card` con métricas reales derivadas automáticamente de la librería.
- **Marco de espécimen:** contenedor enmarcado (borde sólido, sombra dura y cabecera de metadatos) que envuelve por fuera cada preview en vivo o variante sin modificar el marcado HTML interno del componente demostrado.
- **Consola de código:** contenedor enmarcado con barra superior identificadora del formato (`HTML`, `Thymeleaf / HTMX`, `React / Astro`) que presenta cada snippet como texto literal.
- **Entorno de referencia:** compilación estática del sitio (`npm run docs:build`), verificación estática sobre el resultado compilado y entorno DOM simulado (`happy-dom`), sin navegador real.

## 5. Requisitos Funcionales (Criterios de Aceptación en EARS)

### 5.1 Marco estructural, bandas de peligro y cabecera industrial

- **007-RF-01 (Ubiquitous):** EL SISTEMA DEBE mostrar en todas las páginas de documentación (incluida la página de "no encontrado") una banda de peligro superior y una banda de peligro inferior no enfocables (`aria-hidden="true"`), con patrón diagonal de carbón y ámbar sin difuminado construido mediante tokens Tier 2 y borde divisorio sólido de `3px` (`--sm-border-width-heavy`), manteniendo el mismo par de alto contraste en tema claro y tema oscuro y aplicadas exclusivamente en los estilos del sitio de documentación (nunca en la librería distribuida).
- **007-RF-02 (Ubiquitous):** EL SISTEMA DEBE enmarcar el Layout con sidebar de todas las páginas dentro de un marco estructural centrado con bordes laterales sólidos de `3px` (`--sm-border-width-heavy`, en coherencia con el core) sobre la superficie de lienzo base provista por los tokens de la Spec 006.
- **007-RF-03 (Ubiquitous):** EL SISTEMA DEBE presentar en todas las páginas la cabecera industrial del sitio con borde inferior sólido de `3px`, conservando la marca del sistema, su etiqueta técnica de versión (`.sm-code-tag`) y el control interactivo para alternar tema de la Spec 005, y añadiendo un indicador textual de la sección/página activa con contraste mínimo de `4.5:1`.
- **007-RF-04 (Ubiquitous):** EL SISTEMA DEBE construir la navegación lateral de todas las páginas con el componente Sidebar refactorizado en la Spec 006, incorporando en su parte superior el bloque de identidad del Sidebar (emblema SVG inline, identificador y estado `OPERATIONAL`) y preservando el orden, las etiquetas y las URLs de los dos `SidebarMenu` ("Getting started" y "Components") establecidos en `005-RF-05` a `005-RF-09`.

### 5.2 Portada ("Introduction") y guía de instalación ("Installation")

- **007-RF-05 (Ubiquitous):** EL SISTEMA DEBE presentar la página "Introduction" encabezada por un Hero de especificación que muestre una fila de etiquetas técnicas (incluida la versión vigente del paquete), un título principal monoespaciado en mayúsculas, el propósito del lenguaje Semiotic Standard y la enumeración de los dos canales de consumo (`005-RF-13`).
- **007-RF-06 (Ubiquitous):** EL SISTEMA DEBE incluir en el Hero de especificación de "Introduction" exactamente tres tarjetas de métricas construidas con `.sm-card` que reporten datos reales derivados automáticamente de la librería en tiempo de compilación: (1) cantidad de tokens públicos `--sm-*` declarados en la hoja de tokens, (2) cantidad de componentes del catálogo vigente derivado de `DESIGN.md`, y (3) cantidad de dependencias de runtime (`0_DEPS`, derivada de `package.json`), sin métricas ficticias inventadas.
- **007-RF-07 (Ubiquitous):** EL SISTEMA DEBE presentar las secciones de "Introduction" y "Installation" encabezadas por cabeceras editoriales con marcador visual sólido, título monoespaciado en mayúsculas, etiqueta de módulo técnico y borde inferior divisorio sólido (`2px` o `3px` según tokens del core).
- **007-RF-08 (Ubiquitous):** EL SISTEMA DEBE presentar los pasos ordenados de "Installation" enmarcándolos con la nueva jerarquía visual de bordes sólidos, superficies diferenciadas y consolas de código para cada snippet, preservando todos los requisitos de contenido y especificadores reales de `005-RF-14` y `005-RF-15`.

### 5.3 Fichas de componentes y página de "no encontrado"

- **007-RF-09 (Ubiquitous):** EL SISTEMA DEBE presentar cada ficha de componente preservando exactamente las secciones y el orden definidos en `005-RF-16` (título, descripción, preview principal, código de la preview principal y variantes, omitiendo variantes cuando no existan según `005-RF-19`).
- **007-RF-10 (Ubiquitous):** EL SISTEMA DEBE presentar la preview principal y cada variante de una ficha envueltas exteriormente en un marco de espécimen con cabecera técnica, borde sólido y sombra dura, manteniendo intacto el marcado renderizado interno de la preview de modo que siga coincidiendo literalmente con su snippet HTML (`005-RF-20`).
- **007-RF-11 (Ubiquitous):** EL SISTEMA DEBE presentar todos los snippets de las fichas de componentes dentro de consolas de código con barra superior identificadora del formato (`HTML / Static`, `Java Thymeleaf + HTMX`, `React / Astro / Vite` o etiqueta de variante), mostrando el contenido como texto literal sin interpretación ni ejecución (`005-RF-21`).
- **007-RF-12 (Ubiquitous):** EL SISTEMA DEBE mantener operativo en la ficha "Interactive Alerts" el comportamiento de descarte, el control de restauración y el registro visible del último evento `sm-dismiss` o `sm-show` (`005-RF-22`, `005-RF-23`), integrados visualmente con la estética de consola diagnóstica de la referencia.
- **007-RF-13 (Unwanted Behavior):** SI el usuario accede a una URL inexistente, ENTONCES EL SISTEMA DEBE presentar la página de "no encontrado" con estética de alerta técnica de archivo (`404`), conservando las bandas de peligro, la cabecera industrial, el Layout con sidebar y ningún SidebarMenuItem activo (`005-RF-24`).

### 5.4 Temas, accesibilidad y compatibilidad con el sitio

- **007-RF-14 (State-Driven):** MIENTRAS el tema oscuro esté activo en cualquier página del sitio, EL SISTEMA DEBE adaptar todas las superficies, bordes, encabezados editoriales, marcos de espécimen y consolas de código consumiendo exclusivamente tokens semánticos Tier 2 de la Spec 006 (sin colores hexadecimales literales ni tokens Tier 1 `--sm-palette-*` en los estilos propios del sitio), preservando la persistencia y el fallback de tema definidos en `005-RF-10` a `005-RF-12`.
- **007-RF-15 (Ubiquitous):** EL SISTEMA DEBE conservar en todas las páginas el enlace "Skip to content" como primer elemento enfocable (`005-RF-03`) y un título de documento único por página (`005-RF-04`), manteniendo un contraste mínimo de `4.5:1` en textos, etiquetas y controles propios del sitio en ambos temas.
- **007-RF-16 (State-Driven):** MIENTRAS el ancho del contenedor sea inferior al ancho de referencia del Layout con sidebar (`48rem`), EL SISTEMA DEBE apilar el Sidebar sobre el contenido principal y reacomodar las cuadrículas de métricas y variantes en menos columnas sin desbordamiento horizontal ni pérdida de controles en la cabecera industrial.

## 6. Requisitos No Funcionales (Verificables)

- **007-RNF-01 (Librería core sin cambios):** Esta tarea no debe modificar el código fuente de la librería, sus artefactos de distribución, el documento de diseño (`DESIGN.md`) ni su API pública; todos los cambios se limitan al sitio de documentación y a sus verificaciones.
- **007-RNF-02 (Cero dependencias nuevas y cero recursos remotos):** El sitio no debe añadir dependencias de runtime ni de desarrollo, ni cargar fuentes, hojas de estilos, scripts o imágenes desde orígenes remotos (`005-RNF-02`, `005-RNF-04`).
- **007-RNF-03 (Verificadores de Spec 005 y Puerta de Calidad en verde):** La compilación del sitio (`npm run docs:build`), la verificación estática del sitio de documentación compilado y la Puerta de Calidad (`npm run quality`, con Vitest en menos de 30 segundos) deben terminar con código de salida `0`.
- **007-RNF-04 (Fidelidad del catálogo dinámico):** Ninguna métrica ni listado de componentes del sitio debe romperse si el inventario de `DESIGN.md` agrega un componente futuro: las métricas de catálogo y la navegación siguen derivándose del inventario real (`005-CL-01`).
- **007-RNF-05 (Verificación determinista sin navegador real):** Todos los requisitos del sitio se verifican de forma determinista sobre los archivos HTML y CSS generados por `npm run docs:build` y mediante pruebas en el entorno de referencia sin acceso a red.

## 7. Casos Límite (Edge Cases)

- **007-CL-01 (Componente sin variantes):** en fichas sin variantes (como Code Tags y Sidebar), el marco de espécimen de la preview principal y sus consolas de código se muestran completos y la sección de variantes sigue omitiéndose sin contenedor ni cabecera vacía (`005-RF-19`).
- **007-CL-02 (JavaScript deshabilitado en el cliente):** la navegación lateral, el enlace "Skip to content", el layout editorial, las bandas de peligro, los marcos de espécimen y las consolas de código son completamente visibles y navegables sin JavaScript; solo la alternancia de tema y la interactividad de `<semiotic-alert>` dependen de scripts cliente.
- **007-CL-03 (Cabecera en pantallas angostas):** cuando el ancho disponible no alcanza para mostrar todos los elementos de la cabecera industrial en una sola fila, sus bloques se envuelven en filas adicionales sin superponerse ni ocultar el botón de tema.
- **007-CL-04 (Snippet largo sin espacios):** una línea de código extensa dentro de una consola de código desplaza horizontalmente dentro del propio bloque de código sin romper el marco estructural del sitio ni ensanchar la página.

## 8. Fuera de Alcance (Out of Scope)

- Agregar buscador funcional o campo de búsqueda interactivo en la cabecera (presente solo como adorno estático en la referencia; excluido también en la Spec 005).
- Agregar botones de acción sin funcionalidad real presentes en la referencia (`DOWNLOAD_RAW`, `PRINT_SCHEMATICS`, `LOCK_SPEC_VERSION`, toggles de encendido o configuración).
- Mostrar previews o secciones dedicadas a componentes que aún no existen en la librería (formularios, checkboxes, segmented actuator, barras de carga, matriz de pictogramas Semiotic Symbology o filter chips).
- Agregar botón de "copiar al portapapeles", tabla de contenidos flotante, selector de versiones o internacionalización.
- Cargar la tipografía `Space Grotesk` o Tailwind CSS desde CDN.
- Usar bordes de `4px` en los estilos del sitio (alineados a `2px`/`3px` del core).
- Modificar tokens, clases `.sm-*` o Web Components de la librería core (alcance exclusivo de la Spec 006).

## 9. Criterios de Finalización (Definition of Done)

- La dependencia `006` (`refactor_visual_libreria`) está verificada (`verified: true` y `commit_hash` no vacío en `.seb/seb.lock`) antes de planificar esta spec.
- Todos los requisitos (`007-RF-01` a `007-RF-16`) y no funcionales (`007-RNF-01` a `007-RNF-05`) cuentan con verificación programática en `[PASA]` ejecutada mediante `.seb/bin/seb verify refactor_visual_sitio_docs`.
- El verificador estático del sitio compilado y `npm run quality` terminan con código de salida `0`.
- Cero violaciones a `docs/constitution.md`.

## 10. Dudas Abiertas y Puntos por Clarificar

Ninguna duda pendiente.

Decisiones del humano incorporadas en la clarificación:
- **Bloque de identidad del Sidebar (`007-RF-04`):** incluido en la parte superior del Sidebar del sitio con emblema geométrico SVG inline, identificador y estado `OPERATIONAL`, sin alterar los dos `SidebarMenu` de la Spec 005.
- **Métricas del Hero de "Introduction" (`007-RF-06`):** exactamente tres tarjetas `.sm-card` derivadas automáticamente en compilación: cantidad de tokens públicos vigentes, cantidad de componentes del catálogo y dependencias de runtime (`0_DEPS`).
- **Grosor de bordes estructurales (`007-RF-01`, `007-RF-02`, `007-RF-07`):** alineados a `3px` (`--sm-border-width-heavy`) y `2px` (`--sm-border-width`) en coherencia con el core, sin bordes de `4px`.
- **Bandas hazard en tema oscuro (`007-RF-01`, `007-RF-14`):** mantienen el mismo par de alto contraste carbón/ámbar en ambos temas usando exclusivamente tokens Tier 2 (`--sm-color-warning` y `--sm-color-warning-fg`).
- **Solo tokens Tier 2 en los estilos del sitio (`007-RF-14`):** cero colores hex literales y cero tokens Tier 1 (`--sm-palette-*`) en la hoja propia del sitio.
