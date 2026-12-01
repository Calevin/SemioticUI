# Guia Tecnica: Sitio de Documentacion Astro

> **Alcance:** Convenciones practicas para mantener paginas, catalogo y scripts del workspace `docs/` (`docs/src/`) en coherencia con el verificador `tools/docs-check/check-docs-site.js`.

## 1. Cuando Aplica

- Al crear o modificar paginas, layouts, catalogo o scripts dentro de `docs/src/`.
- Al documentar un nuevo componente CSS o Web Component en el sitio de documentacion.
- Al ajustar `docs/astro.config.mjs` o validar `docs/dist/`.

## 2. Reglas y Convenciones

- **Configuracion de salida obligatoria (`docs/astro.config.mjs`):** Mantener `trailingSlash: 'always'`, `build.format: 'directory'` e `inlineStylesheets: 'never'`. El verificador del sitio depende de que cada pagina sea un directorio con barra final y de que las hojas de estilo se publiquen enlazadas.
- **Consumo en vivo de la libreria:** Astro resuelve el alias `semiotic-ui` hacia `../src/index.js` (definido en `docs/astro.config.mjs`). No apuntar paginas de `docs/src/` a `dist/` manualmente.
- **Catalogo alineado con `DESIGN.md`:** La verificacion del sitio deriva los componentes y variantes esperados desde la region de inventario de `DESIGN.md`. Todo componente incorporado a la libreria requiere su ficha en `docs/src/` para pasar el chequeo.
- **Fuente unica para preview y snippet HTML:** El bloque renderizado en vivo (`set:html`) y el snippet de codigo mostrado al usuario deben originarse en la misma cadena fuente para impedir que el ejemplo visual y el codigo copiable diverjan.
- **Snippets de importacion sin falsos positivos:** Al construir cadenas con sentencias `import '...'` para mostrar en snippets (como en `docs/src/catalog/imports.js`), separar la comilla simple al ensamblar el texto para evitar que los controles estaticos de dependencias interpreten el snippet como un import real del modulo.
- **Arranque del tema oscuro:** `docs/src/scripts/theme-boot.js` es un script clasico en linea en `<head>` que lee `window.localStorage.getItem('sm-docs-theme')` dentro de `try...catch` y aplica `data-sm-theme="dark"` antes del primer pintado, degradando silenciosamente al tema claro sin escribir en consola.
- **Verificacion obligatoria tras editar:** Compilar con `npm run docs:build` y validar con `node tools/docs-check/check-docs-site.js docs/dist`.

## 3. Patron de Referencia (Ejemplo Real)

Extracto de `docs/src/catalog/imports.js`:

```javascript
import pkg from '../../../package.json';

const QUOTE = "'";

/**
 * Sentencia de importacion de efecto lateral del especificador dado, entre comillas simples y con punto y coma.
 */
export function importStatement(specifier) {
  return ['import', `${QUOTE}${specifier}${QUOTE};`].join(' ');
}

const cssExport = Object.keys(pkg.exports).find(
  (key) => String(pkg.exports[key]).endsWith('.css') && key !== './tokens.css',
);

export const PACKAGE_NAME = pkg.name;
export const SCRIPT_SPECIFIER = pkg.name;
export const CSS_SPECIFIER = `${pkg.name}${cssExport.slice(1)}`;
export const REACT_IMPORTS = [importStatement(CSS_SPECIFIER), importStatement(SCRIPT_SPECIFIER)].join('\n');
```

## 4. Errores Frecuentes a Evitar

- Evitar cambiar `inlineStylesheets` a `'always'` o `'auto'` en `docs/astro.config.mjs` -> impide que `tools/docs-check/check-docs-site.js` lea las hojas enlazadas.
- Evitar duplicar a mano el HTML de un ejemplo en vivo y su bloque de codigo -> generar ambos desde la misma cadena fuente.
- Evitar escribir literales `import 'semiotic-ui/css'` dentro de strings en `docs/src/catalog/` -> usar `importStatement(...)` de `docs/src/catalog/imports.js`.
- Evitar lanzar excepciones o escribir `console.*` en `docs/src/scripts/theme-boot.js` cuando `localStorage` no este disponible -> mantener el `try...catch` silencioso.
