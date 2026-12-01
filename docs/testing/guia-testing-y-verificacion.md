# Guia Tecnica: Testing, Coherencia y Verificacion

> **Alcance:** Convenciones practicas para escribir tests en `tests/` y ejecutar las herramientas de verificacion bajo `tools/` que no impone automaticamente un linter.

## 1. Cuando Aplica

- Al crear o modificar pruebas bajo `tests/**/*.test.js`.
- Al alterar la API publica de la libreria (`src/css/`, `src/components/`, `src/index.js`) y sincronizar `DESIGN.md`.
- Al verificar artefactos compilados en `dist/` o `docs/dist/`.

## 2. Reglas y Convenciones

- **Entorno de ejecucion por archivo:** `vitest.config.js` configura `environment: 'node'` por defecto para detectar fallos de SSR-safety. Todo archivo de test que requiera DOM o Web Components debe declarar `// @vitest-environment happy-dom` en su primera linea.
- **Resolucion de rutas en Vitest:** Resolver rutas relativas desde el propio archivo usando `import.meta.dirname` o `fileURLToPath(import.meta.url)` junto con `node:path`. No asumir el directorio de trabajo actual ni depender de `readFileSync(new URL(...))` dentro de `happy-dom`, donde el constructor global `URL` difiere del de Node.
- **Coherencia obligatoria con `DESIGN.md`:** `tests/design-doc/coherence.test.js` forma parte de `npm test`. Cualquier alta, baja o cambio en tokens `--sm-*`, clases `.sm-*`, Custom Elements, atributos, eventos `sm-*`, partes `::part(...)`, slots o exportaciones de `src/index.js` obliga a actualizar las tablas de tokens y la region delimitada por `<!-- design-check:inventory -->` en `DESIGN.md`.
- **Stylelint sin excepciones:** `stylelint.config.js` activa `ignoreDisables: true` y carga `tools/stylelint/semiotic-plugin.js`. No introducir directivas `stylelint-disable` en `src/css/`. Si una prueba de lint evalua una regla puntual, verificar la ausencia de esa regla concreta en lugar de exigir `errored === false` frente a reglas ortogonales de `stylelint-config-standard`.
- **Separacion entre suite unitaria y build de Astro:** No invocar compilaciones completas de Astro dentro de `npm test` para mantener la suite por debajo del presupuesto de tiempo. La validacion del sitio generado se ejecuta fuera de Vitest tras `npm run docs:build`:
  `node tools/docs-check/check-docs-site.js docs/dist`.
- **Geometria CSS sin navegador real:** En `happy-dom` no existe motor de layout; las pruebas de componentes CSS verifican presencia y estructura de reglas declaradas, no medidas computadas en pixeles.

## 3. Patron de Referencia (Ejemplo Real)

Extracto basado en `tests/design-doc/coherence.test.js` y `tests/design-doc/repository-sources.js`:

```javascript
// @vitest-environment happy-dom
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { checkDesignDoc, formatDiscrepancies } from '../../tools/design-doc/check-design-doc.js';
import { buildCheckInput, collectLibraryModel, loadRepositorySources } from './repository-sources.js';

// Resolucion independiente del cwd y compatible con happy-dom
const repoRoot = resolve(import.meta.dirname, '../..');

describe('DESIGN.md coherence', () => {
  test('matches the tokens, classes and components of the library', async () => {
    const sources = loadRepositorySources();
    const library = await collectLibraryModel(sources);
    const list = checkDesignDoc(buildCheckInput(sources, library));
    expect(list, `DESIGN.md discrepancies:\n${formatDiscrepancies(list)}\n`).toEqual([]);
  });
});
```

## 4. Errores Frecuentes a Evitar

- Evitar `vitest run -t "<patron>"` como unico control de verificacion (sale con codigo `0` si no coincide ningun test) -> filtrar por ruta de archivo explicita.
- Evitar usar `readFileSync(new URL('./archivo', import.meta.url))` en archivos marcados con `happy-dom` -> usar `resolve(import.meta.dirname, ...)` o `fileURLToPath(import.meta.url)`.
- Evitar abreviar modificadores en `DESIGN.md` (por ejemplo `--primary`) -> escribir siempre la clase completa (`.sm-btn--primary`).
- Evitar ejecutar `npm --workspace=docs run check` -> `@astrojs/check` y `typescript` no estan instalados en el proyecto.
