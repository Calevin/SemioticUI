# Spec 006 — Refactor Visual del Sistema de Tokens y Componentes Existentes de la Librería

- **Tarea ID:** `006`
- **Identificador:** `refactor_visual_libreria`
- **Origen:** Prosa (pedido del humano de rediseñar drásticamente la apariencia del proyecto a partir de la referencia visual `tmp/nueva_referencia_semiotic_ui.html`, dividido en clarificación previa en esta spec para la librería y la Spec 007 para el sitio de documentación)
- **Estado:** `APROBADA`
- **Afecta-UC:** `UC-styles_apply_classes`, `UC-alert_dismiss`

## 1. Contexto y Objetivo (El POR QUÉ)

La apariencia actual de la librería cumple los invariantes básicos del lenguaje visual Semiotic Standard, pero carece del peso gráfico, la jerarquía de superficies y el carácter editorial neo-brutalista industrial buscados para el sistema. Esta tarea actualiza el sistema de tokens visuales (paleta de superficies cálidas de papel industrial, acentos semánticos saturados, jerarquía de bordes, sombras duras y pesos tipográficos) y refactoriza la presentación de los cinco componentes ya existentes en la librería (Buttons, Cards, Code Tags, Interactive Alerts y Sidebar), en tema claro y tema oscuro, sin agregar componentes nuevos ni romper la API pública de clases y Custom Elements ni el comportamiento funcional existente. El resultado sienta la base visual sobre la cual la Spec 007 rediseñará el sitio de documentación.

## 2. Actores y Usuarios

- **Desarrollador consumidor con bundler:** actualiza la librería en React, Astro o Vite y obtiene el nuevo lenguaje visual sobre el mismo marcado y la misma API pública.
- **Desarrollador consumidor sin bundler (CDN / servidor):** consume la hoja de estilos y el script UMD en Thymeleaf, HTMX o HTML plano y recibe la nueva presentación sin cambios de marcado.
- **Usuario final de la aplicación consumidora:** distingue con mayor claridad jerarquías de superficie, estados de acción, avisos semánticos y foco del teclado, tanto en tema claro como en tema oscuro.
- **Agente de IA consumidor del documento de diseño:** consulta `DESIGN.md` actualizado para generar interfaces coherentes con los valores vigentes de tokens.

## 3. Historias de Usuario

- **006-HU-01:** Como desarrollador consumidor, quiero que los tokens y los cinco componentes existentes adopten una estética neo-brutalista industrial de alto contraste y superficies diferenciadas sin cambiar nombres de clases ni atributos, para mejorar la apariencia de mi aplicación sin reescribir su marcado.
- **006-HU-02:** Como usuario final, quiero percibir estados táctiles claros en botones, separación nítida en tarjetas y alertas, y contraste suficiente en todos los estados y temas, para operar la interfaz sin ambigüedad.
- **006-HU-03:** Como mantenedor del Design System, quiero que el rediseño respete todos los invariantes de la constitución, las reglas de lint de estilos y la coherencia automática del documento de diseño, para mantener la verificación determinista en verde.

## 4. Definiciones de Dominio (Opcional)

- **Componentes existentes:** el conjunto cerrado de cinco piezas ya publicadas en el inventario de la librería: Buttons (`.sm-btn`), Cards (`.sm-card`), Code Tags (`.sm-code-tag`), Interactive Alerts (`<semiotic-alert>`) y Sidebar (`.sm-sidebar` y `.sm-sidebar-layout`).
- **Superficies escalonadas (tema claro):** jerarquía de cuatro niveles en tonos cálidos de papel industrial:
  - Lienzo base (`canvas`): `#ECE7DE`
  - Panel estructural (Sidebar y contenedores laterales): `#F4EFE6`
  - Banda secundaria (cabecera y pie por defecto de tarjetas, hover sutil): `#FAF8F5`
  - Superficie principal (tarjetas y controles): `#FFFFFF`
  - Tinta y bordes principales: carbón `#111111`
- **Acentos semánticos de referencia:** valores cromáticos de alta saturación para estados:
  - `danger` (emergencia/peligro): `#DC2626` (hover `#991B1B`), texto claro de alto contraste
  - `warning` (advertencia industrial): `#F59E0B`, texto carbón `#111111`
  - `success` (estado nominal/éxito): `#15803D`, texto claro de alto contraste
  - `info` (información/telemetría): azul técnico `#2563EB`, texto claro de alto contraste
  - `primary` (acción principal de `.sm-btn`): par invertido (`--sm-bg-inverse` / `--sm-text-inverse`, carbón `#111111` con texto claro en tema claro e invertido en tema oscuro), visualmente distinto de `danger` y `warning`.
- **Contraste mínimo:** relación de contraste de al menos `4.5:1` entre texto normal y fondo, calculada con la fórmula de luminancia relativa de WCAG 2.x a partir de los valores resueltos de los tokens semánticos. Los controles `.sm-btn` deshabilitados quedan exentos de este umbral según criterio WCAG 2.x (SC 1.4.3); los items deshabilitados de `.sm-sidebar` conservan el requisito `>= 4.5:1` fijado en `004-RF-17`.
- **Respuesta táctil de pulsado parcial:** desplazamiento positivo de `2px` en ambos ejes (`translate(2px, 2px)`) del botón en estado `:active`, reduciendo su sombra dura de reposo a la sombra pequeña de `2px` (`--sm-shadow-sm`).
- **Elevación en hover:** desplazamiento negativo de `1px` en ambos ejes (`translate(-1px, -1px)`) del botón habilitado en estado `:hover`, ampliando su sombra dura a `6px` (`--sm-shadow-lg`).
- **Entorno de referencia:** entorno DOM simulado (`happy-dom`) y análisis estático de hojas de estilos, sin navegador real, igual que en las Specs 001 a 005.

## 5. Requisitos Funcionales (Criterios de Aceptación en EARS)

### 5.1 Sistema de tokens y temas

- **006-RF-01 (Ubiquitous):** EL SISTEMA DEBE definir en la hoja de tokens del tema claro la jerarquía de cuatro superficies escalonadas en tonos papel industrial cálido —lienzo base (`#ECE7DE`), panel estructural (`#F4EFE6`), banda secundaria (`#FAF8F5`) y superficie principal (`#FFFFFF`)— junto con tinta y bordes principales en carbón (`#111111`).
- **006-RF-02 (Ubiquitous):** EL SISTEMA DEBE definir en la hoja de tokens los acentos semánticos actualizados y sus tokens Tier 2 de texto sobre acento manteniendo `primary` (par invertido) visualmente distinto de `danger`, con `danger` basado en `#DC2626` (hover `#991B1B`), `warning` basado en `#F59E0B`, `success` basado en `#15803D` e `info` basado en `#2563EB`.
- **006-RF-03 (Ubiquitous):** EL SISTEMA DEBE declarar todos los tokens de borde con radio `0px` y grosores dentro de los límites de la constitución (`2px` estándar y `3px` pesado), y todos los tokens de sombra como sombras duras sin difuminado (`blur` igual a `0`) con desplazamientos de `2px` (`sm`), `4px` (`md`) y `6px` (`lg`).
- **006-RF-04 (State-Driven):** MIENTRAS el tema oscuro (`[data-sm-theme="dark"]` o `.sm-theme-dark`) esté activo, EL SISTEMA DEBE redefinir exclusivamente tokens semánticos (Tier 2) armonizados con los acentos saturados, las superficies escalonadas oscuras, los bordes sólidos y las sombras duras, garantizando un contraste mínimo de `4.5:1` entre texto y fondo en todos los componentes existentes y sus estados aplicables (con exención WCAG únicamente en `.sm-btn` deshabilitado).
- **006-RF-05 (Ubiquitous):** EL SISTEMA DEBE expresar toda la presentación de los componentes existentes consumiendo únicamente tokens semánticos (Tier 2), sin referencias directas a tokens de paleta literal (Tier 1), sin colores hexadecimales literales fuera de la hoja de tokens (salvo fallbacks dentro de `var(..., fallback)` en Shadow DOM) y sin gradientes decorativos en las hojas de estilos públicas de la librería.
- **006-RF-06 (Ubiquitous):** EL SISTEMA DEBE actualizar el documento de diseño (`DESIGN.md`) con todos los tokens nuevos o modificados y sus valores claros y oscuros, de modo que la comprobación automática de coherencia de la Spec 002 pase sin discrepancias.

### 5.2 Refactor visual de Buttons (`.sm-btn`)

- **006-RF-07 (Ubiquitous):** EL SISTEMA DEBE presentar `.sm-btn` en tamaño estándar y grande con borde sólido de `3px`, sombra dura de `4px` en reposo, tipografía monoespaciada en mayúsculas de peso fuerte (al menos `700`) y espaciado entre letras entre `0.04em` y `0.08em`.
- **006-RF-08 (Ubiquitous):** EL SISTEMA DEBE presentar la variante `.sm-btn--sm` con borde sólido de `2px` y sombra dura de `2px` en reposo, conservando tipografía monoespaciada en mayúsculas de peso fuerte.
- **006-RF-09 (State-Driven):** MIENTRAS un `.sm-btn` habilitado que no sea `.sm-btn--ghost` reciba `:hover`, EL SISTEMA DEBE aplicar la elevación en hover (`translate(-1px, -1px)` y sombra dura de `6px`); y MIENTRAS reciba `:active`, EL SISTEMA DEBE aplicar la respuesta táctil de pulsado parcial (`translate(2px, 2px)` y sombra dura de `2px`), suprimiendo ambos desplazamientos cuando esté activa la preferencia `prefers-reduced-motion: reduce`.
- **006-RF-10 (Ubiquitous):** EL SISTEMA DEBE presentar la variante `.sm-btn--ghost` con borde discontinuo (`dashed`) de `2px` sin sombra en reposo y contraste mínimo de `4.5:1` en tema claro y tema oscuro.
- **006-RF-11 (Ubiquitous):** EL SISTEMA DEBE presentar todas las variantes de color de `.sm-btn` (`primary` con par invertido, `info`, `success`, `warning`, `danger`) y el estado por defecto con un contraste mínimo de `4.5:1` entre texto y fondo en tema claro y tema oscuro (reposo y hover), asegurando que `primary` y `danger` tengan colores de fondo distintos.
- **006-RF-12 (Unwanted Behavior):** SI un `.sm-btn` está deshabilitado (`:disabled` o `[aria-disabled="true"]`), ENTONCES EL SISTEMA DEBE presentarlo sin sombra dura, con cursor `not-allowed`, opacidad reducida verificable entre `0.4` y `0.6` (exento del mínimo `4.5:1` según WCAG) y omitiendo los estilos visuales de hover y respuesta táctil de pulsado.

### 5.3 Refactor visual de Cards (`.sm-card`)

- **006-RF-13 (Ubiquitous):** EL SISTEMA DEBE presentar `.sm-card` sobre la superficie principal de tarjeta (`#FFFFFF` en tema claro y su equivalente en tema oscuro) con borde sólido pesado de `3px`, sombra dura de `4px` sin difuminado y radio `0px`.
- **006-RF-14 (Ubiquitous):** EL SISTEMA DEBE diferenciar visualmente la cabecera y el pie por defecto de `.sm-card` respecto de su cuerpo mediante la superficie de banda secundaria (`#FAF8F5` en tema claro y su equivalente en tema oscuro) y un borde divisor sólido de al menos `2px`, con el título en tipografía monoespaciada, mayúsculas y peso fuerte (al menos `700`).
- **006-RF-15 (Ubiquitous):** EL SISTEMA DEBE distinguir las variantes semánticas de `.sm-card` (`info`, `success`, `warning`, `danger`) mediante cabecera rellena con el color semántico correspondiente y su token Tier 2 de texto sobre acento garantizando un contraste mínimo de `4.5:1` en ambos temas, preservando en `.sm-card--compact` un relleno reducido junto con el borde sólido de `3px` y la sombra dura de `4px`.

### 5.4 Refactor visual de Code Tags (`.sm-code-tag`)

- **006-RF-16 (Ubiquitous):** EL SISTEMA DEBE presentar `.sm-code-tag` como un sello técnico de alto contraste con borde sólido de `2px`, sombra dura pequeña de `2px` en reposo sin difuminado, radio `0px`, tipografía monoespaciada en mayúsculas de peso fuerte (al menos `700`), espaciado entre letras entre `0.04em` y `0.08em` y contraste mínimo de `4.5:1` en ambos temas.

### 5.5 Refactor visual de Interactive Alerts (`<semiotic-alert>`)

- **006-RF-17 (Ubiquitous):** EL SISTEMA DEBE presentar `<semiotic-alert>` con borde sólido pesado de `3px`, sombra dura de `4px` sin difuminado, franja lateral de acento sólida de entre `6px` y `8px` asociada a la variante semántica (`info`, `success`, `warning`, `danger`), y encabezado y etiqueta `code` en tipografía monoespaciada en mayúsculas de peso fuerte (al menos `700`), garantizando contraste mínimo de `4.5:1` en badge, código, encabezado y cuerpo en ambos temas.
- **006-RF-18 (Ubiquitous):** EL SISTEMA DEBE presentar el botón de cierre de `<semiotic-alert>` (cuando `dismissible` está presente) con borde sólido de `2px`, foco visible sólido sin difuminado y contraste mínimo de `4.5:1` en ambos temas, manteniendo sin cambios los atributos observados, los eventos `sm-dismiss` y `sm-show`, las partes `::part(...)`, los slots y la protección contra inyección de HTML de la Spec 001.

### 5.6 Refactor visual de Sidebar (`.sm-sidebar` y `.sm-sidebar-layout`)

- **006-RF-19 (Ubiquitous):** EL SISTEMA DEBE presentar `.sm-sidebar` sobre la superficie de panel estructural (`#F4EFE6` en tema claro y su equivalente en tema oscuro) con borde sólido pesado de `3px` en todo su perímetro y sombra dura, con sus `.sm-sidebar-item` separados por bordes sólidos de `2px` y texto en tipografía monoespaciada en mayúsculas de peso fuerte (al menos `700`).
- **006-RF-20 (State-Driven):** MIENTRAS un `.sm-sidebar-item` sea item activo (`aria-current="page"`), EL SISTEMA DEBE conservar su presentación de bloque invertido (color de fondo y color de texto distintos del reposo) junto con una franja de acento lateral sólida de entre `6px` y `8px` (en cumplimiento de `004-RF-05`), manteniendo un contraste mínimo de `4.5:1` en reposo, hover, activo, deshabilitado y etiquetas en tema claro y tema oscuro (en cumplimiento de `004-RF-17`).

## 6. Requisitos No Funcionales (Verificables)

- **006-RNF-01 (API pública de clases y Custom Elements intacta):** El conjunto de clases `.sm-*` públicas, Custom Elements `<semiotic-*>`, atributos observados, eventos `sm-*`, partes `::part(...)`, slots y exportaciones de la librería debe permanecer idéntico al inventario previo; solo se permite agregar tokens `--sm-*` nuevos en la hoja de tokens para superficies, bordes y texto semántico sobre acentos (Tier 2) necesarios para cumplir `006-RF-01` a `006-RF-05`.
- **006-RNF-02 (Cero dependencias nuevas y cero recursos remotos):** La tarea no debe añadir dependencias de runtime ni de desarrollo, ni cargar fuentes, imágenes o scripts remotos desde la librería.
- **006-RNF-03 (Puerta de Calidad y compilación en verde):** La Puerta de Calidad (`npm run quality`: compilación de la librería, suite completa de Vitest —incluidos los tests de las Specs 001, 002, 003, 004 y 005— y lint de estilos Stylelint sin desactivar reglas) y la compilación del sitio de documentación (`npm run docs:build`) deben terminar con código de salida `0`.
- **006-RNF-04 (Presupuesto de tiempo y determinismo):** La suite completa de Vitest debe seguir terminando en menos de 30 segundos en el entorno de desarrollo NixOS (`003-CHK-10`), con ejecución determinista y sin acceso a red.
- **006-RNF-05 (Verificación por reglas declaradas y luminancia):** Los requisitos visuales de tokens, grosores, sombras, pesos tipográficos, respuestas de estado y relación de contraste `>= 4.5:1` se verifican programáticamente sobre los valores de los tokens y las reglas CSS declaradas en el entorno de referencia, sin navegador real.

## 7. Casos Límite (Edge Cases)

- **006-CL-01 (Fallback en Shadow DOM de `<semiotic-alert>`):** si `<semiotic-alert>` se monta en una página que no cargó la hoja de estilos pública de tokens, sus fallbacks internos `var(--sm-*, <fallback>)` deben reflejar la nueva paleta clara (`#FFFFFF`, `#111111`, `#2563EB`, `#15803D`, `#F59E0B`, `#DC2626`) y bordes sin difuminado para mantener una presentación coherente.
- **006-CL-02 (Botón con `href` o elemento `<button>` nativo):** la presentación de `.sm-btn`, incluida la elevación en hover, la respuesta táctil de pulsado parcial y la variante `.sm-btn--ghost`, debe aplicarse de forma consistente tanto sobre `<button>` como sobre `<a>` con clase `.sm-btn`.
- **006-CL-03 (Item de Sidebar activo y deshabilitado a la vez):** conserva la prioridad visual de deshabilitado y la franja lateral de acento de `6px`–`8px` (`004-CL-03`), cumpliendo contraste mínimo `4.5:1`.
- **006-CL-04 (Tarjeta sin cabecera ni pie):** una `.sm-card` que solo contiene cuerpo debe renderizar correctamente con su borde sólido de `3px` y sombra dura de `4px` sin bordes divisores huérfanos.
- **006-CL-05 (Alerta con variante inválida o ausente):** `<semiotic-alert>` normaliza a la variante `info` y aplica los estilos actualizados de `info` (`#2563EB`) sin lanzar excepciones (`001-RF-07`, `001-CL-06`).
- **006-CL-06 (Preferencia de movimiento reducido):** con `prefers-reduced-motion: reduce`, `.sm-btn` omite transiciones y desplazamientos en `:hover` y `:active` sin perder el cambio visual de color o borde.

## 8. Fuera de Alcance (Out of Scope)

- Agregar componentes nuevos presentes en `tmp/nueva_referencia_semiotic_ui.html` (campos de formulario/búsqueda, checkboxes, segmented actuators, barras de progreso multi-carga, matriz de pictogramas Semiotic Symbology, filter chips interactivos o bandas hazard como componente del core).
- Agregar nuevas clases `.sm-*` o nuevas variantes de componentes existentes (por ejemplo variantes de color en `.sm-code-tag` o en `.sm-sidebar`).
- Rediseñar el layout, la cabecera, las bandas diagonales hazard, los heroes o las páginas del sitio de documentación Astro: ese trabajo corresponde a la Spec 007 (dependiente de esta spec).
- Modificar `docs/constitution.md` para permitir bordes de `4px` o gradientes decorativos en el core de la librería.
- Cargar fuentes web externas (como Google Fonts para `Space Grotesk`) o empaquetar tipografías binarias de terceros.
- Verificación visual mediante capturas de pantalla en un navegador real.
- Actualizar la versión del paquete en `package.json` o la versión declarada en `DESIGN.md` (proceso de release separado).
- Mantener en `[PASA]` los controles sellados históricos que comparan el árbol contra commits previos (`001-CHK-25`, `004-CHK-01`, `004-CHK-08` y `004-CHK-15`, que verifican diff vacío contra `6fa86a0` o `4178cb8`). Quedan como evidencia histórica y su resellado corresponde a una Operación One-Off ejecutada por el humano. Los tests de Vitest de las Specs 001 a 005 sí deben seguir pasando completos dentro de `npm run quality`.

## 9. Criterios de Finalización (Definition of Done)

- Todos los requisitos (`006-RF-01` a `006-RF-20`) y no funcionales (`006-RNF-01` a `006-RNF-05`) cuentan con verificación programática en `[PASA]` ejecutada mediante `.seb/bin/seb verify refactor_visual_libreria`.
- `DESIGN.md` supera sin discrepancias la comprobación de coherencia de la Spec 002 dentro de `npm test`.
- Cero violaciones a `docs/constitution.md` y cero violaciones de Stylelint.

## 10. Dudas Abiertas y Puntos por Clarificar

Ninguna duda pendiente.

Decisiones del humano incorporadas en la clarificación:
- **Colores de `.sm-btn--primary` e `info`:** `primary` conserva el par invertido (`--sm-bg-inverse` / `--sm-text-inverse`), separado de `danger` (`#DC2626`) y `warning` (`#F59E0B`); `info` adopta azul técnico `#2563EB` con texto claro (`>= 4.5:1`).
- **Tokens Tier 2 y superficies:** `006-RNF-01` autoriza nuevos tokens `--sm-*` Tier 2 para superficies, bordes y texto sobre acentos semánticos (eliminando referencias Tier 1 en componentes); las cuatro superficies claras se mapean a `#ECE7DE` (lienzo), `#F4EFE6` (panel estructural/Sidebar), `#FAF8F5` (banda secundaria) y `#FFFFFF` (superficie principal).
- **Variantes de `.sm-card` y `.sm-code-tag`:** las variantes semánticas de `.sm-card` pasan a cabecera rellena con el color semántico y contraste `>= 4.5:1`; `.sm-code-tag` incorpora sombra dura pequeña de `2px` en reposo.
- **Estados de `.sm-btn`:** `:hover` mantiene elevación (`-1px`, sombra `6px`), `:active` aplica hundimiento parcial (`2px`, sombra `2px`), ambos sin desplazamiento en `prefers-reduced-motion: reduce`; `:disabled` sigue criterio WCAG (exento de `4.5:1`, con opacidad reducida verificable).
- **Sidebar:** conserva item activo invertido + franja lateral de `6px`–`8px` y borde de `3px` en todo el perímetro, sumando divisores sólidos de `2px` entre items y tipografía monoespaciada en mayúsculas `>= 700`.
- **Controles históricos sellados:** `004-CHK-01`, `004-CHK-08` y `004-CHK-15` se documentan fuera de alcance junto con `001-CHK-25` (sujetos a Operación One-Off), manteniendo toda la suite Vitest de las Specs 001 a 005 en verde.
