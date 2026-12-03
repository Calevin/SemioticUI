// Metricas reales derivadas en tiempo de compilacion para el Hero de Introduction (007-RF-06, 007-RNF-04)
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pkg from '../../../package.json';
import { parseTokenSheet } from '../../../tools/design-doc/css-model.js';
import { CATALOG } from './index.js';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const tokensCss = readFileSync(join(repoRoot, 'src', 'css', 'tokens.css'), 'utf8');

/**
 * Devuelve exactamente 3 metricas reales derivadas de tokens.css, el catalogo y package.json.
 */
export function getSiteMetrics() {
  const { light } = parseTokenSheet(tokensCss);
  const tokenCount = light.size;
  const componentCount = String(CATALOG.length).padStart(2, '0');
  const runtimeDeps = Object.keys(pkg.dependencies ?? {}).length;

  return [
    {
      id: 'tokens',
      label: 'TOKENS',
      value: `${tokenCount}_ACTIVE`,
      detail: 'TIER_1_AND_TIER_2',
    },
    {
      id: 'components',
      label: 'CATALOG',
      value: `${componentCount}_READY`,
      detail: 'VERIFIED_PIECES',
    },
    {
      id: 'deps',
      label: 'RUNTIME',
      value: `${runtimeDeps}_DEPS`,
      detail: 'ZERO_LOCKIN',
    },
  ];
}
