# Plan Técnico — refactor_visual_sitio_docs (Spec 007)

- **Spec Origen:** `specs/007_refactor_visual_sitio_docs_spec.md`
- **Verificador Asociado:** `specs/007_refactor_visual_sitio_docs_verificador.md`
- **Estado:** `PLANIFICADO`
- **Dependencias:** `006` (`refactor_visual_libreria`), verificada en `.seb/seb.lock` (`verified: true`) y commiteada en `d127f58`.
- **Precondición de ejecución:** todos los comandos, `.seb/bin/seb verify` incluido, se ejecutan dentro del dev shell (`nix develop` o direnv), con `npm install` ya ejecutado (`MEMORY.md` sección 3).
- **Fuente única de verificación:** la tabla de `specs/007_refactor_visual_sitio_docs_verificador.md`, ejecutada por `.seb/bin/seb verify refactor_visual_sitio_docs`. Esta tarea no crea, modifica ni configura hooks (`MEMORY.md` D-03).

## 1. Resumen Arquitectónico y Aislamiento de Lógica

**Refactor visual exclusivo del sitio Astro (`docs/`), sin tocar la librería core (`src/`, `DESIGN.md`).** Toda la nueva capa visual del sitio de documentación se construye sobre los tokens semánticos Tier 2 y los cinco componentes refactorizados en la Spec 006, preservando al 100 % el contrato estructural, la navegación, el catálogo dinámico y el verificador estático `tools/docs-check/check-docs-site.js` de la Spec 005.

1. **Métricas reales derivadas en compilación (`docs/src/catalog/metrics.js`):**
   - Calcula en tiempo de build: (a) cantidad de tokens públicos `--sm-*` en `src/css/tokens.css` usando `parseTokenSheet` de `tools/design-doc/css-model.js`, (b) cantidad de componentes del catálogo (`CATALOG.length`, derivado de `DESIGN.md`), y (c) cantidad de dependencias de runtime en `package.json` (`0_DEPS`).
   - Garantiza `007-RF-06` y `007-RNF-04` sin cifras hardcodeadas.

2. **Shell editorial neo-brutalista (`DocsLayout.astro`, `SiteHeader.astro`, `SiteNav.astro`, `docs.css`):**
   - **Bandas de peligro (`007-RF-01`):** `<div class="doc-hazard-bar doc-hazard-bar--top" aria-hidden="true">` y `<footer class="doc-hazard-bar doc-hazard-bar--bottom" aria-hidden="true">`, no enfocables para conservar `"Skip to content"` como primer elemento enfocable (`005-RF-03`). Su patrón diagonal usa exclusivamente tokens Tier 2 (`--sm-color-warning` y `--sm-color-warning-fg`) y borde divisorio de `3px` (`--sm-border-width-heavy`), manteniendo carbón/ámbar en ambos temas sin colores hex literales.
   - **Marco estructural (`007-RF-02`):** `.doc-shell` centra el layout con bordes laterales de `3px` (`--sm-border-width-heavy`) sobre `--sm-bg-canvas` y aloja `.sm-sidebar-layout.doc-layout`.
   - **Cabecera industrial (`007-RF-03`):** `<header class="doc-header">` con borde inferior de `3px`, marca `SEMIOTIC UI SYSTEM`, etiqueta `.sm-code-tag` con `V{pkg.version}`, indicador de ubicación activa `[data-doc-location]` y `#theme-toggle`.
   - **Bloque de identidad del Sidebar (`007-RF-04`):** `<div class="doc-sidebar-identity" data-doc-identity>` dentro de `nav.sm-sidebar[data-doc-nav]` antes de los dos `.sm-sidebar-menu`, con emblema geométrico SVG inline (sin atributo `style` ni recursos remotos, compatible con `checkNavVisibility` de la Spec 005), versión y estado `OPERATIONAL`.

3. **Páginas editoriales, marcos de espécimen y consolas de código (`index.astro`, `installation.astro`, `ComponentPage.astro`, `404.astro`):**
   - **Portada (`index.astro`, `007-RF-05` a `007-RF-07`):** Hero de especificación (`[data-doc-hero]`) con fila de etiquetas técnicas, `<h1>Introduction</h1>`, descripción del Semiotic Standard, cuadrícula `[data-doc-metrics]` con exactamente tres `.sm-card.sm-card--compact` de métricas reales, y sección editorial de canales de consumo.
   - **Instalación (`installation.astro`, `007-RF-07`, `007-RF-08`):** cabecera editorial y lista `<ol class="doc-steps">` donde cada paso se enmarca con cabecera técnica y consola de código `<figure class="doc-code">`.
   - **Fichas de componentes (`ComponentPage.astro`, `components/[slug].astro`, `007-RF-09` a `007-RF-12`):** conservan el orden exacto `[data-doc-section]` (`title`, `description`, `preview`, `code`, `variants`). Cada `.doc-preview` queda envuelta **exteriormente** en `<div class="doc-specimen" data-doc-specimen>` con barra `.doc-specimen-bar` sin alterar el HTML interno de `.doc-preview` (`005-RF-20`). Cada snippet vive en una consola `<figure class="doc-code">` con cabecera `.doc-code-caption` y `<pre class="doc-pre"><code>` desplazable horizontalmente (`007-CL-04`). Los controles de Interactive Alerts se integran en una consola diagnóstica `.doc-controls`.
   - **Página 404 (`404.astro`, `007-RF-13`):** panel `.sm-card.sm-card--danger` con cabecera `ARCHIVE // 404_ERROR`, `<h1>Not found</h1>` y enlace a `/`, dentro del mismo layout con bandas hazard y sin item activo.

4. **Verificación visual estática dedicada (`tools/docs-check/visual-check.js`, `check-docs-visual.js`, `tests/docs/site-visual.test.js`):**
   - Sigue el patrón probado de la Spec 005 (`MEMORY.md` `[003/004]`): la lógica pura de chequeo visual y de `docs.css` (solo Tier 2, sin bordes `>= 4px`, contraste `>= 4.5:1` en claro y oscuro) se prueba en Vitest con fixtures rápidos, y el CLI valida el sitio compilado `docs/dist` fuera de Vitest para preservar el presupuesto `< 30 s`.

## 2. Mapa de Archivos a Crear o Modificar

| Archivo / Ruta | Acción | Responsabilidad Técnica | Requisitos Cubiertos |
| :--- | :--- | :--- | :--- |
| `docs/src/catalog/metrics.js` | `CREAR` | Deriva las 3 métricas reales de la librería (tokens públicos, componentes del catálogo, dependencias de runtime) | `007-RF-06`, `007-RNF-04` |
| `docs/src/layouts/DocsLayout.astro` | `MODIFICAR` | Añade bandas hazard superior/inferior no enfocables y marco estructural `.doc-shell` alrededor de `.sm-sidebar-layout`; pasa `pageName` a `SiteHeader` | `007-RF-01`, `007-RF-02`, `007-RF-15` |
| `docs/src/components/SiteHeader.astro` | `MODIFICAR` | Evoluciona la cabecera a cabecera industrial con indicador `[data-doc-location]` y borde `3px`, conservando marca, versión y `#theme-toggle` | `007-RF-03`, `007-CL-03` |
| `docs/src/components/SiteNav.astro` | `MODIFICAR` | Añade `.doc-sidebar-identity` (SVG geométrico inline sin `style`, versión y `STATUS: OPERATIONAL`) antes de los dos `.sm-sidebar-menu` | `007-RF-04`, `007-RNF-02` |
| `docs/src/pages/index.astro` | `MODIFICAR` | Hero de especificación con etiquetas técnicas, `<h1>Introduction</h1>`, 3 tarjetas `.sm-card` desde `getSiteMetrics()` y cabecera editorial de canales | `007-RF-05`, `007-RF-06`, `007-RF-07` |
| `docs/src/pages/installation.astro` | `MODIFICAR` | Cabecera editorial y pasos enmarcados con consolas de código `<figure class="doc-code">` conservando todos los snippets reales de Spec 005 | `007-RF-07`, `007-RF-08` |
| `docs/src/components/ComponentPage.astro` | `MODIFICAR` | Cabeceras editoriales, marcos de espécimen `.doc-specimen` envolviendo `.doc-preview` y consolas de código para preview principal y variantes | `007-RF-09`, `007-RF-10`, `007-RF-11`, `007-CL-01` |
| `docs/src/pages/components/[slug].astro` | `MODIFICAR` | Integra los controles de Interactive Alerts (`#restore-alerts`, `#event-log`) con cabecera diagnóstica `.doc-controls` | `007-RF-12` |
| `docs/src/pages/404.astro` | `MODIFICAR` | Estiliza la página 404 como panel técnico `.sm-card.sm-card--danger` manteniendo `<h1>Not found</h1>` y enlace a `/` | `007-RF-13` |
| `docs/src/styles/docs.css` | `MODIFICAR` | Rediseño completo del sitio usando exclusivamente tokens Tier 2 (cero hex, cero `--sm-palette-*`, cero bordes `>= 4px`, contraste `>= 4.5:1`, responsivo) | `007-RF-01` a `007-RF-16`, `007-CL-02` a `007-CL-04` |
| `tools/docs-check/visual-check.js` | `CREAR` | Función pura `checkDocsVisual({ pages, docsCss }, context)` con códigos de fallo deterministas (sección 3.2) | Soporte de `007-RF-01` a `007-RF-16` |
| `tools/docs-check/check-docs-visual.js` | `CREAR` | CLI que carga `docs/dist` + `docs/src/styles/docs.css` + `src/css/tokens.css` y ejecuta `checkDocsVisual` | `007-RNF-03`, `007-RNF-05` |
| `tests/docs/site-visual.test.js` | `CREAR` | Tests unitarios de `checkDocsVisual` (fixtures válidos y cada código de fallo) + verificación directa de `docs.css` y contraste WCAG en ambos temas | `007-RF-01` a `007-RF-16`, `007-RNF-05` |

**No se modifican:** `src/**`, `DESIGN.md`, `package.json`, `package-lock.json`, `docs/package.json`, `docs/astro.config.mjs`, `docs/src/scripts/**`, `docs/src/catalog/{index,imports,buttons,cards,code-tags,interactive-alerts,sidebar}.js`, `tools/docs-check/{site-check,check-docs-site,site-model,sidebar-demo}.js`, `docs/constitution.md` ni `.agents/`.

## 3. Contratos, Firmas y Modelo de Datos

### 3.1 Contrato de Métricas Reales (`docs/src/catalog/metrics.js`)

```js
// Devuelve exactamente 3 metricas reales derivadas de tokens.css, CATALOG y package.json
export function getSiteMetrics()
// -> Array<{ id: 'tokens' | 'components' | 'deps', label: string, value: string, detail: string }>
```

- `tokens`: cantidad de tokens públicos `--sm-*` declarados en `:root` de `src/css/tokens.css` (ej. `44_ACTIVE`).
- `components`: `CATALOG.length` (ej. `05_READY`).
- `deps`: cantidad de dependencias de runtime en `package.json` (`0_DEPS`).

### 3.2 Contrato de Códigos de `checkDocsVisual` (`tools/docs-check/visual-check.js`)

| Código | Condición de fallo | Requisitos |
| :--- | :--- | :--- |
| `hazard-bar-missing` | Falta `.doc-hazard-bar--top` o `.doc-hazard-bar--bottom` con `aria-hidden="true"` en alguna página, o el elemento es enfocable | `007-RF-01`, `007-RF-15` |
| `shell-missing` | Falta `.doc-shell` envolviendo `.sm-sidebar-layout.doc-layout` en alguna página | `007-RF-02` |
| `header-location-missing` | Falta `[data-doc-location]` no vacío dentro de `header.doc-header` en alguna página | `007-RF-03` |
| `sidebar-identity-missing` | Falta `.doc-sidebar-identity[data-doc-identity]` con `<svg>` inline y texto `OPERATIONAL` dentro de `nav.sm-sidebar[data-doc-nav]` | `007-RF-04` |
| `hero-metrics-invalid` | La página `/` no tiene `[data-doc-hero]` o `[data-doc-metrics]` no contiene exactamente 3 `.sm-card` con los valores reales de tokens, componentes y `0_DEPS` | `007-RF-05`, `007-RF-06`, `007-RNF-04` |
| `section-header-missing` | Falta `.doc-section-header` con `.doc-section-marker` en `Introduction`, `Installation` o fichas de componentes | `007-RF-07`, `007-RF-08` |
| `specimen-frame-missing` | Alguna `.doc-preview` de una ficha no está envuelta en `.doc-specimen[data-doc-specimen]` con `.doc-specimen-bar` | `007-RF-10`, `007-CL-01` |
| `code-console-invalid` | Algún snippet en `Installation` o fichas no vive en `figure.doc-code` con `figcaption.doc-code-caption` y `pre.doc-pre code`, o faltan controles diagnósticos en Interactive Alerts | `007-RF-08`, `007-RF-11`, `007-RF-12` |
| `not-found-style-invalid` | La página 404 no presenta `.sm-card.sm-card--danger` con etiqueta `404` y `<h1>Not found</h1>` | `007-RF-13` |
| `docs-css-tier2-invalid` | `docs.css` contiene colores hex literales, referencias `--sm-palette-*` o la banda hazard no usa tokens Tier 2 | `007-RF-01`, `007-RF-14` |
| `docs-css-border-width-invalid` | `docs.css` declara algún borde estructural de `4px` o mayor (debe usar `--sm-border-width` / `--sm-border-width-heavy`) | `007-RF-01`, `007-RF-02`, `007-RF-07` |
| `docs-contrast-invalid` | Algún par texto/fondo declarado en `docs.css` queda por debajo de `4.5:1` en tema claro o tema oscuro | `007-RF-03`, `007-RF-14`, `007-RF-15` |
| `responsive-rule-missing` | Falta `flex-wrap: wrap` en `.doc-header`, rejilla adaptable en `.doc-metrics` o `overflow-x: auto` en `.doc-pre` | `007-RF-16`, `007-CL-03`, `007-CL-04` |

## 4. Decisiones Técnicas Justificadas

- **Decisión 1: bandas hazard con `repeating-linear-gradient` sobre tokens Tier 2 (`--sm-color-warning-fg` y `--sm-color-warning`).** Estos dos tokens resuelven a `#111` y `#f59e0b` en ambos temas, logrando el patrón industrial exacto sin un solo color hex literal en `docs.css` y sin tocar `src/css/` (donde Stylelint prohíbe gradientes).
- **Decisión 2: `.doc-specimen` envuelve por fuera a `.doc-preview`.** El verificador sellado de la Spec 005 (`site-check.js`) compara `preview.innerHTML` directamente contra el snippet HTML. Envolver `.doc-preview` con un contenedor padre `.doc-specimen` y una barra hermana `.doc-specimen-bar` añade el marco editorial sin riesgo de `snippet-mismatch`.
- **Decisión 3: SVG inline sin atributo `style` dentro de `.doc-sidebar-identity`.** `checkNavVisibility` de la Spec 005 prohíbe cualquier atributo `hidden`, `inert` o `style` dentro de `nav.sm-sidebar[data-doc-nav]`. El emblema geométrico usa únicamente atributos SVG (`viewBox`, `width`, `height`, `fill`) y clases CSS.
- **Decisión 4: no modificar `tools/docs-check/check-docs-site.js` ni `site-check.js`.** El verificador de la Spec 005 permanece intacto como prueba de no regresión (`007-RNF-03`), y las validaciones visuales nuevas viven en `tools/docs-check/visual-check.js` y `check-docs-visual.js`.

## 5. Secuencia de Tareas Atómicas (TDD: Test en Rojo -> Código -> Test en Verde)

_Regla para el Agente Implementador: ejecuta UNA tarea a la vez en orden. Está prohibido editar `src/**`, `DESIGN.md`, `docs/constitution.md`, `specs/007_*_spec.md` y `specs/007_*_verificador.md`, así como debilitar tests. Ningún archivo bajo `tests/` puede contener la cadena `dist/`._

- [ ] **T1. Herramienta de verificación visual y tests unitarios en rojo** (`007-RF-01` a `007-RF-16`, `007-RNF-05`)
  - _Archivos:_ `tools/docs-check/visual-check.js`, `tools/docs-check/check-docs-visual.js`, `tests/docs/site-visual.test.js`
  - _Hecho cuando:_ los tests con fixtures de `tests/docs/site-visual.test.js` pasan, mientras los tests sobre el `docs.css` real y la ejecución de `node tools/docs-check/check-docs-visual.js docs/dist` fallan (rojo esperado).
- [ ] **T2. Métricas reales derivadas de la librería** (`007-RF-06`, `007-RNF-04`)
  - _Archivos:_ `docs/src/catalog/metrics.js`
  - _Hecho cuando:_ `getSiteMetrics()` devuelve las 3 métricas reales (`tokens`, `components`, `deps`) derivadas de `src/css/tokens.css`, `CATALOG` y `package.json`.
- [ ] **T3. Shell editorial: bandas hazard, marco estructural, cabecera industrial y bloque de identidad del Sidebar** (`007-RF-01` a `007-RF-04`, `007-RF-15`, `007-CL-03`)
  - _Archivos:_ `docs/src/layouts/DocsLayout.astro`, `docs/src/components/SiteHeader.astro`, `docs/src/components/SiteNav.astro`
  - _Hecho cuando:_ `npm run docs:build` compila y `check-docs-site.js` sigue pasando sin errores.
- [ ] **T4. Portada Hero, guía de instalación y página 404** (`007-RF-05` a `007-RF-08`, `007-RF-13`)
  - _Archivos:_ `docs/src/pages/index.astro`, `docs/src/pages/installation.astro`, `docs/src/pages/404.astro`
  - _Hecho cuando:_ `npm run docs:build` compila y `check-docs-site.js` sigue pasando sin errores.
- [ ] **T5. Fichas de componentes: marcos de espécimen, consolas de código y consola diagnóstica de alertas** (`007-RF-09` a `007-RF-12`, `007-CL-01`, `007-CL-04`)
  - _Archivos:_ `docs/src/components/ComponentPage.astro`, `docs/src/pages/components/[slug].astro`
  - _Hecho cuando:_ `npm run docs:build` compila y `check-docs-site.js` confirma `snippet-mismatch` en cero.
- [ ] **T6. Hoja de estilos `docs/src/styles/docs.css` (100 % Tier 2, bordes `2px`/`3px`, contraste `>= 4.5:1`, responsivo)** (`007-RF-01`, `007-RF-02`, `007-RF-14` a `007-RF-16`, `007-CL-02` a `007-CL-04`)
  - _Archivos:_ `docs/src/styles/docs.css`
  - _Hecho cuando:_ `vitest run tests/docs/site-visual.test.js`, `npm run docs:build`, `node tools/docs-check/check-docs-site.js docs/dist` y `node tools/docs-check/check-docs-visual.js docs/dist` devuelven exit code `0`.
- [ ] **T7. Validación de contratos no funcionales y puerta global** (`007-RNF-01` a `007-RNF-05`)
  - _Archivos:_ ninguno nuevo; corregir cualquier desviación sin relajar controles.
  - _Hecho cuando:_ `.seb/bin/seb verify refactor_visual_sitio_docs` reporta el 100 % de los controles (`007-CHK-01` a `007-CHK-09` y `007-CHK-99`) en `[PASA]`.
