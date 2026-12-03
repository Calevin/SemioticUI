# Plan Técnico — refactor_visual_libreria (Spec 006)

- **Spec Origen:** `specs/006_refactor_visual_libreria_spec.md`
- **Verificador Asociado:** `specs/006_refactor_visual_libreria_verificador.md`
- **Estado:** `PLANIFICADO`
- **Dependencias:** ninguna declarada en la spec. `006-CHK-99` reejecuta la Puerta de Calidad (`npm run quality`), la compilación del sitio (`npm run docs:build`) y su verificación estática (`check-docs-site.js`) para detectar regresiones de las Specs 001 a 005.
- **Precondición de ejecución:** todos los comandos, `.seb/bin/seb verify` incluido, se ejecutan dentro del dev shell (`nix develop` o direnv), con `npm install` ya ejecutado (`MEMORY.md` sección 3).
- **Fuente única de verificación:** la tabla de `specs/006_refactor_visual_libreria_verificador.md`, ejecutada por `.seb/bin/seb verify refactor_visual_libreria`. Esta tarea no crea, modifica ni configura hooks (`MEMORY.md` D-03).

## 1. Resumen Arquitectónico y Aislamiento de Lógica

**Refactor visual sin alterar la API pública de componentes.** La librería conserva intactos sus 26 nombres de clase `.sm-*`, su único Custom Element (`<semiotic-alert>`), sus atributos observados, eventos (`sm-dismiss`, `sm-show`), partes (`::part`), slots y exportaciones de `src/index.js` (`006-RNF-01`). La transformación estética se apoya en tres pilares:

1. **Sistema de tokens de dos niveles ampliado y limpio (`src/css/tokens.css`):**
   - **Tier 1 (`--sm-palette-*`):** conserva todos los nombres previos, actualiza los valores hacia papel industrial cálido (`#ffffff`, `#faf8f5`, `#f4efe6`, `#ece7de`, `#e4ddd0`), carbón puro (`#111111` con escala oscura `#181a1d`, `#202429`, `#282d34`, `#323842`) y acentos saturados (`#2563eb`, `#15803d`, `#f59e0b`, `#dc2626` con sus respectivos tonos hover).
   - **Tier 2 (`--sm-bg-*`, `--sm-text-*`, `--sm-color-*`):** agrega los tokens semánticos estrictamente necesarios para la jerarquía de 4 superficies (`--sm-bg-panel` y `--sm-bg-surface-subtle` junto a los existentes `--sm-bg-canvas`, `--sm-bg-surface`, `--sm-bg-surface-muted`) y los cuatro tokens de texto sobre acento (`--sm-color-info-fg`, `--sm-color-success-fg`, `--sm-color-warning-fg`, `--sm-color-danger-fg`). Esto permite eliminar por completo las referencias directas a Tier 1 (`--sm-palette-*`) que hoy tenía `src/css/buttons.css` (`006-RF-05`).
   - **Tema oscuro (`:root[data-sm-theme='dark'], .sm-theme-dark`):** redefine únicamente tokens Tier 2, manteniendo contraste WCAG 2.x `>= 4.5:1` en todos los estados aplicables (`006-RF-04`) y conservando `--sm-text-muted` por debajo de `4.5:1` en modo claro sobre `--sm-bg-panel` para no invalidar la mutación existente de `004-CHK-09`.

2. **Actualización estética de los cinco componentes existentes:**
   - **`.sm-btn` (`src/css/buttons.css`):** borde pesado `3px` (`--sm-border-width-heavy`), sombra dura `4px`, tipografía mono `font-weight: 800`, elevación en `:hover`, hundimiento parcial en `:active` (`translate(2px, 2px)` + `--sm-shadow-sm`), `.sm-btn--sm` con borde `2px` y sombra `2px`, `.sm-btn--ghost` con borde `2px dashed` sin sombra y sin transformación en `:active`, `:disabled` con criterio WCAG (`opacity: 0.52`, sin sombra, `cursor: not-allowed`) y respeto estricto a `prefers-reduced-motion: reduce`.
   - **`.sm-card` (`src/css/cards.css`):** superficie blanca (`--sm-bg-surface`), borde `3px`, sombra `4px`, cabecera y pie por defecto en banda secundaria (`--sm-bg-surface-subtle`) con divisores sólidos de `3px`, título mono `font-weight: 800`, y variantes semánticas (`info`, `success`, `warning`, `danger`) con **cabecera rellena** usando `--sm-color-<v>` y `--sm-color-<v>-fg` (`>= 4.5:1`).
   - **`.sm-code-tag` (`src/css/base.css`):** sello técnico con borde `2px`, fondo `--sm-bg-surface-subtle`, sombra dura pequeña (`--sm-shadow-sm`), radio `0px` y tipografía mono mayúscula `font-weight: 800`.
   - **`<semiotic-alert>` (`src/components/semiotic-alert.js`):** borde exterior `3px`, sombra `4px`, franja lateral sólida de `8px`, tipografía mono `font-weight: 800` en badge/code/heading, botón de cierre con borde `2px`, fallbacks en Shadow DOM alineados a la nueva paleta clara (`006-CL-01`) y sin cambios en su lógica ni en su API pública.
   - **`.sm-sidebar` (`src/css/sidebar.css`):** superficie de panel estructural (`--sm-bg-panel`), borde de `3px` en todo el perímetro, sombra `4px`, items en tipografía mono mayúscula `font-weight: 700` separados por borde inferior sólido de `2px`, conservando el item activo invertido + franja lateral de `6px` (`004-RF-05`) y `>= 4.5:1` en todos los estados (`004-RF-17`).

3. **Verificación determinista por reglas declaradas y luminancia (`tests/visual-refactor/`):**
   - Reutiliza el parser puro y el calculador de luminancia WCAG de `tests/components/sidebar/css-rules.js` (sin dependencias nuevas y sin repetir código).
   - Añade cuatro suites de tests con mensajes de aserción fijos (sección 3.5) que el verificador valida mediante mutaciones de caja negra en copias temporales del repositorio, sin fijar diffs de commit que bloqueen specs futuras (`MEMORY.md` decisión `[005]`).

## 2. Mapa de Archivos a Crear o Modificar

| Archivo / Ruta | Acción | Responsabilidad Técnica | Requisitos Cubiertos |
| :--- | :--- | :--- | :--- |
| `src/css/tokens.css` | `MODIFICAR` | Actualizar paleta Tier 1, agregar superficies Tier 2 (`--sm-bg-panel`, `--sm-bg-surface-subtle`) y textos sobre acento (`--sm-color-*-fg`), armonizar tema oscuro | `006-RF-01` a `006-RF-05`, `006-RNF-01` |
| `src/css/base.css` | `MODIFICAR` | Actualizar `.sm-code-tag` (superficie secundaria, sombra dura `2px`, peso `800`, `border-radius: var(--sm-radius)`) | `006-RF-05`, `006-RF-16` |
| `src/css/buttons.css` | `MODIFICAR` | Actualizar `.sm-btn` y variantes: borde `3px`, `.sm-btn--sm` (`2px`/`--sm-shadow-sm`), `.sm-btn--ghost` (`2px dashed` sin sombra/transform activo), solo Tier 2 (`--sm-color-*-fg`) | `006-RF-05`, `006-RF-07` a `006-RF-12`, `006-CL-02`, `006-CL-06` |
| `src/css/cards.css` | `MODIFICAR` | Actualizar `.sm-card`: borde `3px`, cabecera/pie en `--sm-bg-surface-subtle` con divisor `3px`, variantes semánticas con cabecera rellena Tier 2 (`>= 4.5:1`), `.sm-card--compact` | `006-RF-05`, `006-RF-13` a `006-RF-15`, `006-CL-04` |
| `src/css/sidebar.css` | `MODIFICAR` | Actualizar `.sm-sidebar` a `--sm-bg-panel`, divisores `2px` entre `.sm-sidebar-item`, tipografía mono mayúscula `>= 700`, preservando `004-RF-05` y `004-RF-17` | `006-RF-05`, `006-RF-19`, `006-RF-20`, `006-CL-03` |
| `src/components/semiotic-alert.js` | `MODIFICAR` | Actualizar CSS de plantilla Shadow DOM: borde `3px`, tokens Tier 2 `*-fg`, botón de cierre `2px`, pesos `800` y fallbacks claros actualizados | `006-RF-17`, `006-RF-18`, `006-CL-01`, `006-CL-05` |
| `DESIGN.md` | `MODIFICAR` | Sincronizar tablas de tokens Tier 1 y Tier 2 (claro y oscuro) y prosa de componentes manteniendo contrato de coherencia de la Spec 002 | `006-RF-06` |
| `tests/visual-refactor/helpers.js` | `CREAR` | Utilidades compartidas sobre `css-rules.js` para leer hojas `src/css/`, extraer `<style>` de `semiotic-alert.js`, resolver alias `--_*` y detectar gradientes | Soporte de `006-RF-01` a `006-RF-20` |
| `tests/visual-refactor/tokens-and-themes.test.js` | `CREAR` | Tests de superficies, acentos, geometría, tema oscuro y prohibición de Tier 1 / hex / gradientes en componentes | `006-RF-01` a `006-RF-05` |
| `tests/visual-refactor/buttons.test.js` | `CREAR` | Tests de geometría, `.sm-btn--sm`, hover/active, reduced-motion, ghost, contraste de variantes y deshabilitado WCAG | `006-RF-07` a `006-RF-12`, `006-CL-02`, `006-CL-06` |
| `tests/visual-refactor/cards-and-tags.test.js` | `CREAR` | Tests de `.sm-card` (superficie, cabecera/pie, cuerpo solo, variantes con cabecera rellena y contraste, compact) y `.sm-code-tag` | `006-RF-13` a `006-RF-16`, `006-CL-04` |
| `tests/visual-refactor/alert-and-sidebar.test.js` | `CREAR` | Tests de `<semiotic-alert>` (reglas Shadow DOM, contraste, fallbacks sin tokens, normalización runtime) y `.sm-sidebar` (panel, divisores, mono mayúscula, activo + deshabilitado) | `006-RF-17` a `006-RF-20`, `006-CL-01`, `006-CL-03`, `006-CL-05` |

**No se modifican:** `src/index.js`, `docs/**`, `package.json`, `package-lock.json`, `docs/package.json`, `vite.config.js`, `vitest.config.js`, `stylelint.config.js`, `tools/**`, los tests existentes de las Specs 001 a 005, `docs/constitution.md` ni `.agents/`.

## 3. Contratos, Firmas y Modelo de Datos

### 3.1 Contrato de Tokens (`src/css/tokens.css`) y Tabla de Contraste Verificada

**Tier 1 — Paleta literal (`:root`):**

| Token | Valor | Estado |
| :--- | :--- | :--- |
| `--sm-palette-ivory-0` | `#ffffff` | Nuevo (superficie principal) |
| `--sm-palette-ivory-25` | `#faf8f5` | Nuevo (banda secundaria) |
| `--sm-palette-ivory-50` | `#f4efe6` | Actualizado (panel estructural) |
| `--sm-palette-ivory-100` | `#ece7de` | Actualizado (lienzo base) |
| `--sm-palette-ivory-200` | `#e4ddd0` | Actualizado (superficie atenuada / hover) |
| `--sm-palette-carbon-950` | `#111111` | Actualizado (tinta, bordes, lienzo oscuro) |
| `--sm-palette-carbon-900` | `#181a1d` | Actualizado (panel oscuro) |
| `--sm-palette-carbon-850` | `#202429` | Nuevo (superficie principal oscura) |
| `--sm-palette-carbon-800` | `#282d34` | Actualizado (banda secundaria oscura) |
| `--sm-palette-carbon-750` | `#323842` | Nuevo (superficie atenuada oscura) |
| `--sm-palette-carbon-700` | `#3d444d` | Conservado (texto secundario claro) |
| `--sm-palette-carbon-500` | `#69727d` | Conservado (texto atenuado claro) |
| `--sm-palette-amber-400` | `#f59e0b` | Actualizado (`warning`) |
| `--sm-palette-amber-500` | `#d97706` | Actualizado (`warning-hover`) |
| `--sm-palette-amber-100` | `#fef3c7` | Conservado (`warning-surface`) |
| `--sm-palette-red-500` | `#dc2626` | Actualizado (`danger`) |
| `--sm-palette-red-600` | `#991b1b` | Actualizado (`danger-hover`) |
| `--sm-palette-red-100` | `#fde2e2` | Conservado (`danger-surface`) |
| `--sm-palette-green-500` | `#15803d` | Actualizado (`success`) |
| `--sm-palette-green-600` | `#166534` | Actualizado (`success-hover`) |
| `--sm-palette-green-100` | `#dcfce7` | Conservado (`success-surface`) |
| `--sm-palette-cyan-500` | `#2563eb` | Actualizado (`info`, azul técnico) |
| `--sm-palette-cyan-600` | `#1d4ed8` | Actualizado (`info-hover`) |
| `--sm-palette-cyan-100` | `#dbeafe` | Conservado (`info-surface`) |

**Tier 2 — Tokens semánticos (claro y oscuro):**

| Token | Valor claro (`:root`) | Valor oscuro (`:root[data-sm-theme='dark'], .sm-theme-dark`) |
| :--- | :--- | :--- |
| `--sm-bg-canvas` | `var(--sm-palette-ivory-100)` (`#ece7de`) | `var(--sm-palette-carbon-950)` (`#111111`) |
| `--sm-bg-panel` | `var(--sm-palette-ivory-50)` (`#f4efe6`) | `var(--sm-palette-carbon-900)` (`#181a1d`) |
| `--sm-bg-surface-subtle` | `var(--sm-palette-ivory-25)` (`#faf8f5`) | `var(--sm-palette-carbon-800)` (`#282d34`) |
| `--sm-bg-surface` | `var(--sm-palette-ivory-0)` (`#ffffff`) | `var(--sm-palette-carbon-850)` (`#202429`) |
| `--sm-bg-surface-muted` | `var(--sm-palette-ivory-200)` (`#e4ddd0`) | `var(--sm-palette-carbon-750)` (`#323842`) |
| `--sm-bg-inverse` | `var(--sm-palette-carbon-950)` (`#111111`) | `var(--sm-palette-ivory-50)` (`#f4efe6`) |
| `--sm-text-primary` | `var(--sm-palette-carbon-950)` (`#111111`) | `var(--sm-palette-ivory-50)` (`#f4efe6`) |
| `--sm-text-secondary` | `var(--sm-palette-carbon-700)` (`#3d444d`) | `var(--sm-palette-ivory-200)` (`#e4ddd0`) |
| `--sm-text-muted` | `var(--sm-palette-carbon-500)` (`#69727d`) | `#9aa3ae` |
| `--sm-text-inverse` | `var(--sm-palette-ivory-0)` (`#ffffff`) | `var(--sm-palette-carbon-950)` (`#111111`) |
| `--sm-border-color` | `var(--sm-palette-carbon-950)` (`#111111`) | `var(--sm-palette-ivory-100)` (`#ece7de`) |
| `--sm-color-info` / `-hover` / `-fg` | `cyan-500` / `cyan-600` / `ivory-0` | *(hereda del claro)* |
| `--sm-color-info-surface` | `var(--sm-palette-cyan-100)` | `#132a42` |
| `--sm-color-success` / `-hover` / `-fg` | `green-500` / `green-600` / `ivory-0` | *(hereda del claro)* |
| `--sm-color-success-surface` | `var(--sm-palette-green-100)` | `#122d1f` |
| `--sm-color-warning` / `-hover` / `-fg` | `amber-400` / `amber-500` / `carbon-950` | *(hereda del claro)* |
| `--sm-color-warning-surface` | `var(--sm-palette-amber-100)` | `#332708` |
| `--sm-color-danger` / `-hover` / `-fg` | `red-500` / `red-600` / `ivory-0` | *(hereda del claro)* |
| `--sm-color-danger-surface` | `var(--sm-palette-red-100)` | `#3b1315` |

**Contraste mínimo WCAG 2.x verificado matemáticamente (`>= 4.5:1`):**
- Superficies claras con `--sm-text-primary` (`#111111`): `#ffffff` (`18.88`), `#faf8f5` (`17.82`), `#f4efe6` (`16.49`), `#ece7de` (`15.34`), `#e4ddd0` (`13.99`).
- Superficies oscuras con `--sm-text-primary` (`#f4efe6`): `#111111` (`16.49`), `#181a1d` (`15.30`), `#202429` (`13.70`), `#282d34` (`12.10`), `#323842` (`10.30`).
- Sidebar deshabilitado y etiqueta (`--sm-text-secondary` sobre `--sm-bg-panel`): claro `8.60:1`, oscuro `12.97:1`.
- Acentos con su `*-fg` (reposo / hover, ambos temas): `info` (`5.17` / `7.14`), `success` (`5.01` / `7.10`), `warning` (`8.79` / `5.92`), `danger` (`4.83` / `8.31`), `primary` (`18.88` claro / `16.49` oscuro).
- Superficies tenues de alerta (`--sm-color-*-surface` con `--sm-text-primary`): todos `>= 11.5:1` en ambos temas.

### 3.2 Contrato de Hojas de Componentes (`src/css/`)

- **`src/css/base.css` (`@layer sm.base`):**
  - `.sm-code-tag`: `border: var(--sm-border-width) solid var(--sm-border-color)`, `border-radius: var(--sm-radius)`, `background-color: var(--sm-bg-surface-subtle)`, `color: var(--sm-text-primary)`, `box-shadow: var(--sm-shadow-sm)`, `font-family: var(--sm-font-mono)`, `font-weight: 800`, `letter-spacing: 0.08em`, `text-transform: uppercase`.
- **`src/css/buttons.css` (`@layer sm.components`):**
  - `.sm-btn`: `border: var(--sm-border-width-heavy) solid var(--_btn-border)`, `box-shadow: var(--sm-shadow-md)`, `font-family: var(--sm-font-mono)`, `font-weight: 800`, `letter-spacing: 0.06em`, `text-transform: uppercase`.
  - `.sm-btn:hover:not(:disabled, [aria-disabled='true'])`: `transform: translate(-1px, -1px)`, `box-shadow: var(--sm-shadow-lg)`.
  - `.sm-btn:active:not(:disabled, [aria-disabled='true'])`: `transform: translate(2px, 2px)`, `box-shadow: var(--sm-shadow-sm)`.
  - `.sm-btn:disabled, .sm-btn[aria-disabled='true']`: `opacity: 0.52`, `box-shadow: var(--sm-shadow-none)`, `cursor: not-allowed`.
  - `.sm-btn--{primary|info|success|warning|danger}`: consumen exclusivamente `--sm-bg-inverse` / `--sm-text-inverse` o `--sm-color-<v>` / `--sm-color-<v>-fg` / `--sm-color-<v>-hover`.
  - `.sm-btn--sm`: `border-width: var(--sm-border-width)`, `box-shadow: var(--sm-shadow-sm)`.
  - `.sm-btn--ghost` (declarado después de `.sm-btn--sm` para que conserve ausencia de sombra cuando se combinen): `--_btn-bg: transparent`, `border-width: var(--sm-border-width)`, `border-style: dashed`, `box-shadow: var(--sm-shadow-none)`; en `:active:not(:disabled, [aria-disabled='true'])` fija `transform: none` y `box-shadow: var(--sm-shadow-none)`.
  - `@media (prefers-reduced-motion: reduce)`: `transition: none` y `transform: none` en hover/active.
- **`src/css/cards.css` (`@layer sm.components`):**
  - `.sm-card`: `--_card-header-bg: var(--sm-bg-surface-subtle)`, `--_card-header-fg: var(--sm-text-primary)`, `border: var(--sm-border-width-heavy) solid var(--sm-border-color)`, `border-radius: var(--sm-radius)`, `background-color: var(--sm-bg-surface)`, `color: var(--sm-text-primary)`, `box-shadow: var(--sm-shadow-md)`.
  - `.sm-card-header`: `border-block-end: var(--sm-border-width-heavy) solid var(--sm-border-color)`, `background-color: var(--_card-header-bg)`, `color: var(--_card-header-fg)`. Sin `border-inline-start`.
  - `.sm-card-title`: `font-family: var(--sm-font-mono)`, `font-weight: 800`, `text-transform: uppercase`.
  - `.sm-card-body`: sin bordes divisores (`006-CL-04`).
  - `.sm-card-footer`: `border-block-start: var(--sm-border-width-heavy) solid var(--sm-border-color)`, `background-color: var(--sm-bg-surface-subtle)`.
  - `.sm-card--{info|success|warning|danger}`: redefinen `--_card-header-bg: var(--sm-color-<v>)` y `--_card-header-fg: var(--sm-color-<v>-fg)`.
  - `.sm-card--compact`: reduce `padding-block` (`var(--sm-space-2)`) y `padding-inline` (`var(--sm-space-3)`), sin alterar borde ni sombra de `.sm-card`.
- **`src/css/sidebar.css` (`@layer sm.components`):**
  - Conserva todos los selectores obligatorios de la Spec 004 (`structure.test.js`, `states.test.js`, `layout.test.js`, `tokens-theme.test.js`, `contrast.test.js`).
  - `.sm-sidebar`: `background-color: var(--sm-bg-panel)`, `border: var(--sm-border-width-heavy) solid var(--sm-border-color)`, `box-shadow: var(--sm-shadow-md)`.
  - `.sm-sidebar-item`: `background-color: var(--sm-bg-panel)`, `border-block-end: var(--sm-border-width) solid var(--sm-border-color)`, `font-family: var(--sm-font-mono)`, `font-weight: 700`, `letter-spacing: 0.05em`, `text-transform: uppercase`, conservando `border-inline-start: 6px solid transparent` y `overflow-wrap: anywhere`.
  - `.sm-sidebar-item[aria-current='page']`: mantiene `border-inline-start-color: var(--sm-color-warning)` y el bloque invertido (`--sm-bg-inverse` / `--sm-text-inverse`).

### 3.3 Contrato de `<semiotic-alert>` (`src/components/semiotic-alert.js`)

- `:host`: `--_alert-bg: var(--sm-bg-surface, #ffffff)`, `--_alert-fg: var(--sm-text-primary, #111111)`, `--_alert-border: var(--sm-border-color, #111111)`, `--_alert-border-width: var(--sm-border-width-heavy, 3px)`, `--_alert-control-border-width: var(--sm-border-width, 2px)`, `--_alert-shadow: var(--sm-shadow-md, 4px 4px 0 0 #111111)`, `--_alert-accent: var(--sm-color-info, #2563eb)`, `--_alert-accent-surface: var(--sm-color-info-surface, #dbeafe)`, `--_alert-accent-fg: var(--sm-color-info-fg, #ffffff)`.
- `@layer variants`: `success` (`#15803d` / `#dcfce7` / `#ffffff`), `warning` (`#f59e0b` / `#fef3c7` / `#111111`), `danger` (`#dc2626` / `#fde2e2` / `#ffffff`), cada uno enlazado a su `--sm-color-<v>`, `--sm-color-<v>-surface` y `--sm-color-<v>-fg`.
- `.alert`: `border: var(--_alert-border-width) solid var(--_alert-border)` (`3px`), `border-inline-start: 8px solid var(--_alert-accent)`, `box-shadow: var(--_alert-shadow)`.
- `.badge`, `.code`, `.heading`: `font-family: var(--_alert-font-mono)`, `font-weight: 800`, `text-transform: uppercase`.
- `.close-btn`: `border: var(--_alert-control-border-width) solid var(--_alert-border)` (`2px`), `:focus-visible` con `outline: var(--sm-focus-width, 3px) solid var(--sm-focus-color, #2563eb)`.
- Ningún cambio en `observedAttributes`, `part`, `<slot>`, `dismiss()`, `show()`, eventos `sm-dismiss`/`sm-show` ni escape de texto (`textContent`).

### 3.4 API de Helpers de Prueba (`tests/visual-refactor/helpers.js`)

```js
// Carga y fusiona reglas de cualquier hoja bajo src/css/
export function readSheetCss(fileName) // -> string
export function loadSheetModel(fileName) // -> Map<string, Map<string, string>>
// Extrae el bloque <style> de src/components/semiotic-alert.js y lo parsea
export function readAlertStyleCss() // -> string
export function loadAlertStyleModel() // -> Map<string, Map<string, string>>
// Resuelve una declaracion combinando alias --_* locales de la variante/regla y tokens del tema
export function resolveScopedValue(value, localDecls, theme) // -> string
// Detecta gradientes CSS prohibidos en hojas de la libreria
export function findGradients(css) // -> string[]
```

Ningún archivo bajo `tests/visual-refactor/` contiene la cadena `dist/` (`001-CHK-05`). Todas las rutas se resuelven con `import.meta.dirname` y `node:path`.

### 3.5 Mensajes de Aserción (Contrato con el Verificador)

Toda aserción en `tests/visual-refactor/*.test.js` usa `expect(valor, 'mensaje')`:

| Mensaje | Archivo de test | Significa |
| :--- | :--- | :--- |
| `surface-hierarchy-invalid` | `tokens-and-themes` | Alguna de las 4 superficies claras (`#ece7de`, `#f4efe6`, `#faf8f5`, `#ffffff`) o la tinta/borde `#111111` no coincide |
| `semantic-accent-invalid` | `tokens-and-themes` | Acentos (`#dc2626`, `#991b1b`, `#f59e0b`, `#15803d`, `#2563eb`), tokens `*-fg` o distinción `primary` vs `danger` incumplidos |
| `geometry-token-invalid` | `tokens-and-themes` | Radio != `0px`, grosores != `2px`/`3px` o sombras fuera de `2px`/`4px`/`6px` con blur `0` |
| `dark-theme-invalid` | `tokens-and-themes` | Tema oscuro redefine tokens Tier 1, no escalona superficies o falla contraste `>= 4.5:1` |
| `tier1-or-gradient-forbidden` | `tokens-and-themes` | Una hoja de componente usa `--sm-palette-*`, color hex literal o gradiente CSS |
| `btn-geometry-invalid` | `buttons` | `.sm-btn` no declara borde `3px`, sombra `4px`, mono mayúscula `>= 700` o `letter-spacing` en `[0.04em, 0.08em]`, o limita por etiqueta HTML |
| `btn-sm-invalid` | `buttons` | `.sm-btn--sm` no declara borde `2px` y sombra `2px` |
| `btn-interaction-invalid` | `buttons` | `:hover` no aplica `translate(-1px, -1px)` + sombra `6px` o `:active` no aplica `translate(2px, 2px)` + sombra `2px` |
| `btn-ghost-invalid` | `buttons` | `.sm-btn--ghost` no declara `2px dashed`, no suprime sombra/transform activo o falla contraste `>= 4.5:1` |
| `btn-contrast-invalid` | `buttons` | Alguna variante de `.sm-btn` (reposo o hover, claro u oscuro) baja de `4.5:1` o `primary` iguala a `danger` |
| `btn-disabled-invalid` | `buttons` | `:disabled` / `[aria-disabled='true']` no quita sombra, no usa `not-allowed`, sale de opacidad `[0.4, 0.6]` o no se excluye de hover/active |
| `btn-reduced-motion-invalid` | `buttons` | Falta `@media (prefers-reduced-motion: reduce)` con `transition: none` y `transform: none` |
| `card-surface-invalid` | `cards-and-tags` | `.sm-card` no usa superficie principal (`#ffffff` claro), borde `3px`, sombra `4px` y radio `0px` |
| `card-sections-invalid` | `cards-and-tags` | Cabecera/pie no usan banda secundaria distinta del cuerpo o borde divisor `>= 2px`, título no es mono/uppercase/`>= 700`, o cuerpo declara bordes huérfanos |
| `card-variant-invalid` | `cards-and-tags` | Alguna variante semántica de `.sm-card` no rellena cabecera con su color Tier 2 y `*-fg` con contraste `>= 4.5:1` en ambos temas |
| `card-compact-invalid` | `cards-and-tags` | `.sm-card--compact` no reduce relleno o altera borde/sombra |
| `code-tag-invalid` | `cards-and-tags` | `.sm-code-tag` no declara borde `2px`, sombra dura `2px`, radio `0px`, mono/uppercase/`>= 700`/`0.04em..0.08em` o contraste `>= 4.5:1` |
| `alert-visual-invalid` | `alert-and-sidebar` | `<semiotic-alert>` no declara borde `3px`, sombra `4px`, franja `6px`–`8px`, botón de cierre `2px`, foco sólido o mono/uppercase/`>= 700` |
| `alert-fallback-invalid` | `alert-and-sidebar` | Fallbacks `var(--sm-*, fallback)` sin tokens no resuelven a la nueva paleta clara o a borde `3px` / radio `0px` / blur `0` |
| `alert-contrast-invalid` | `alert-and-sidebar` | Algún par texto/fondo de `<semiotic-alert>` (badge, code, heading, body, close-button) baja de `4.5:1` en claro u oscuro |
| `sidebar-visual-invalid` | `alert-and-sidebar` | `.sm-sidebar` no usa `--sm-bg-panel`, borde `3px` perimetral, divisores `2px` en items o tipografía mono mayúscula `>= 700` |

## 4. Decisiones Técnicas Justificadas

- **Decisión 1: incorporar `--sm-bg-panel`, `--sm-bg-surface-subtle` y `--sm-color-{info|success|warning|danger}-fg` en Tier 2.** Resuelve simultáneamente las 4 superficies escalonadas (`006-RF-01`) y la eliminación de las referencias Tier 1 que hoy existen en `src/css/buttons.css` (`006-RF-05`), sin renombrar ni eliminar ningún token existente.
  - _Alternativa descartada:_ reutilizar `--sm-bg-surface-muted` para cabecera de tarjeta y hover del Sidebar a la vez; impediría distinguir `#faf8f5` (cabecera/pie) de `#e4ddd0` (hover).
- **Decisión 2: conservar `--sm-palette-carbon-500` (`#69727d`) en `--sm-text-muted`.** Mantiene el contraste `4.26:1` sobre `--sm-bg-panel` (`#f4efe6`) de modo que el control de mutación existente de la Spec 004 (`004-CHK-09`) siga detectando correctamente la regresión si alguien asigna `--sm-text-muted` a un item deshabilitado.
- **Decisión 3: declarar `.sm-btn--ghost` después de `.sm-btn--sm` en `buttons.css`.** Al tener ambos especificidad `(0,1,0)`, este orden garantiza que un botón combinado `.sm-btn.sm-btn--ghost.sm-btn--sm` conserve `box-shadow: var(--sm-shadow-none)` y `border-style: dashed`.
- **Decisión 4: verificador sin anclaje a `git diff <commit>`.** Siguiendo el aprendizaje registrado en `MEMORY.md` (`[005]`), los controles de la Spec 006 validan el conjunto exacto de 26 clases `.sm-*`, los manifests de dependencias y mutaciones de caja negra en directorios temporales, evitando generar nuevos controles frágiles para specs futuras (como la Spec 007).
- **Decisión 5: reutilizar `tests/components/sidebar/css-rules.js`.** Evita duplicar el parser CSS y la fórmula WCAG 2.x, manteniendo la suite completa muy por debajo del presupuesto de 30 s (`006-RNF-04`).
- **Riesgo conocido (fuera de esta tarea):** modificar `src/css/tokens.css`, `base.css`, `buttons.css`, `cards.css` y `src/components/semiotic-alert.js` deja en `[FALLA]` los controles históricos sellados `001-CHK-25`, `004-CHK-01`, `004-CHK-08` y `004-CHK-15` (que exigen `git diff` vacío contra commits previos), documentado explícitamente en `## 8. Fuera de Alcance` de la Spec 006. Toda la suite Vitest de las Specs 001 a 005 sí permanece en verde.

## 5. Secuencia de Tareas Atómicas (TDD: Test en Rojo -> Código -> Test en Verde)

_Regla para el Agente Implementador: ejecuta UNA tarea a la vez en orden. Está prohibido editar `docs/constitution.md`, `specs/006_*_spec.md` y `specs/006_*_verificador.md`, y debilitar un test para que pase. Ningún archivo bajo `tests/` puede contener la cadena `dist/`._

- [ ] **T1. Helpers y tests de tokens y temas en rojo** (`006-RF-01` a `006-RF-05`)
  - _Archivos:_ `tests/visual-refactor/helpers.js`, `tests/visual-refactor/tokens-and-themes.test.js`
  - _Hecho cuando:_ `vitest run tests/visual-refactor/tokens-and-themes.test.js` falla con `surface-hierarchy-invalid`, `semantic-accent-invalid` y `tier1-or-gradient-forbidden` sobre el código actual.
- [ ] **T2. Refactor de `src/css/tokens.css`** (`006-RF-01` a `006-RF-04`)
  - _Archivos:_ `src/css/tokens.css`
  - _Hecho cuando:_ los tests de superficies, acentos, geometría y tema oscuro pasan en `tokens-and-themes.test.js` (quedando solo `tier1-or-gradient-forbidden` por las referencias Tier 1 previas en `buttons.css`) y `stylelint src/css/tokens.css` devuelve exit code `0`.
- [ ] **T3. Tests en rojo y refactor de Buttons (`.sm-btn`)** (`006-RF-05`, `006-RF-07` a `006-RF-12`, `006-CL-02`, `006-CL-06`)
  - _Archivos:_ `tests/visual-refactor/buttons.test.js` (primero en rojo) y `src/css/buttons.css`
  - _Hecho cuando:_ los comandos `006-CHK-01`, `006-CHK-02`, `006-CHK-04` y `006-CHK-05` devuelven exit code `0`.
- [ ] **T4. Tests en rojo y refactor de Cards (`.sm-card`) y Code Tags (`.sm-code-tag`)** (`006-RF-13` a `006-RF-16`, `006-CL-04`)
  - _Archivos:_ `tests/visual-refactor/cards-and-tags.test.js` (primero en rojo), `src/css/cards.css` y `src/css/base.css`
  - _Hecho cuando:_ los comandos `006-CHK-06` y `006-CHK-07` devuelven exit code `0`.
- [ ] **T5. Tests en rojo y refactor de Interactive Alerts (`<semiotic-alert>`)** (`006-RF-17`, `006-RF-18`, `006-CL-01`, `006-CL-05`)
  - _Archivos:_ `tests/visual-refactor/alert-and-sidebar.test.js` (primero en rojo) y `src/components/semiotic-alert.js`
  - _Hecho cuando:_ el comando `006-CHK-08` devuelve exit code `0` y `tests/components/semiotic-alert` sigue en verde.
- [ ] **T6. Refactor de Sidebar (`.sm-sidebar`)** (`006-RF-19`, `006-RF-20`, `006-CL-03`)
  - _Archivos:_ `src/css/sidebar.css`
  - _Hecho cuando:_ el comando `006-CHK-09` devuelve exit code `0` (pasando tanto `tests/visual-refactor/alert-and-sidebar.test.js` como toda la suite `tests/components/sidebar/` de la Spec 004).
- [ ] **T7. Sincronización de `DESIGN.md`** (`006-RF-06`)
  - _Archivos:_ `DESIGN.md`
  - _Hecho cuando:_ el comando `006-CHK-03` devuelve exit code `0` (la suite `tests/design-doc/` completa sin discrepancias).
- [ ] **T8. Contratos no funcionales y puerta global** (`006-RNF-01` a `006-RNF-05`)
  - _Archivos:_ ninguno nuevo; corregir cualquier desviación sin relajar tests ni controles. Registrar hallazgos nuevos en `MEMORY.md` con `seb memory-add`.
  - _Hecho cuando:_ los comandos `006-CHK-10`, `006-CHK-11`, `006-CHK-12` y `006-CHK-99` devuelven exit code `0` y `.seb/bin/seb verify refactor_visual_libreria` reporta el 100 % en `[PASA]`.
