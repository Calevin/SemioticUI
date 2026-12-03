// Utilidades compartidas para la verificacion visual determinista de la Spec 006
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { stripCssComments } from '../../tools/design-doc/css-model.js';
import {
  COMPONENT_LAYER,
  contrastRatio,
  findRule,
  isHexColor,
  listMerged,
  loadThemes,
  mergeRules,
  normalizeAtRule,
  normalizeSelector,
  parseLength,
  parseRules,
  referencedTokens,
  resolveValue,
} from '../components/sidebar/css-rules.js';

// Resolucion de rutas desde este archivo para independencia del directorio de trabajo
const repoRoot = resolve(import.meta.dirname, '../..');
export const CSS_DIR = join(repoRoot, 'src', 'css');
export const ALERT_PATH = join(repoRoot, 'src', 'components', 'semiotic-alert.js');
export const BASE_LAYER = '@layer sm.base';
export const TOKENS_LAYER = '@layer sm.tokens';

export {
  COMPONENT_LAYER,
  contrastRatio,
  findRule,
  isHexColor,
  listMerged,
  loadThemes,
  mergeRules,
  normalizeAtRule,
  normalizeSelector,
  parseLength,
  parseRules,
  referencedTokens,
  resolveValue,
};

/**
 * Lee el texto de una hoja de estilos bajo src/css/.
 */
export function readSheetCss(fileName) {
  return readFileSync(join(CSS_DIR, fileName), 'utf8');
}

/**
 * Carga y fusiona las reglas de una hoja de estilos bajo src/css/.
 */
export function loadSheetModel(fileName) {
  return mergeRules(parseRules(readSheetCss(fileName)));
}

/**
 * Extrae el contenido del bloque <style> embebido en src/components/semiotic-alert.js.
 */
export function readAlertStyleCss() {
  const source = readFileSync(ALERT_PATH, 'utf8');
  const match = /<style>([\s\S]*?)<\/style>/.exec(source);
  return match ? match[1] : '';
}

/**
 * Parsea y fusiona las reglas del Shadow DOM de <semiotic-alert>.
 */
export function loadAlertStyleModel() {
  return mergeRules(parseRules(readAlertStyleCss()));
}

/**
 * Resuelve una declaracion combinando alias locales (--_*) y tokens del tema activo.
 */
export function resolveScopedValue(value, localMaps, theme) {
  const scope = new Map(theme);
  for (const decls of localMaps) {
    if (!decls) continue;
    for (const [prop, val] of decls) {
      if (prop.startsWith('--')) scope.set(prop, val);
    }
  }
  return resolveValue(value, scope);
}

/**
 * Separa un shorthand de borde u outline ya resuelto en ancho (px), estilo y color.
 */
const BORDER_STYLES = new Set([
  'solid',
  'dashed',
  'dotted',
  'double',
  'groove',
  'ridge',
  'inset',
  'outset',
  'none',
  'hidden',
]);

export function parseStroke(value) {
  const parts = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  return {
    width: parts.map(parseLength).find((length) => length && length.unit === 'px') ?? null,
    style: parts.find((part) => BORDER_STYLES.has(part)) ?? null,
    color: parts.find((part) => !parseLength(part) && !BORDER_STYLES.has(part)) ?? null,
  };
}

/**
 * Parsea una sombra dura simple (offsetX offsetY blur [spread] color) ya resuelta.
 */
export function parseShadow(value) {
  const clean = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean || clean === 'none') return { none: true, x: 0, y: 0, blur: 0, spread: 0, color: 'transparent' };
  const parts = clean.split(' ');
  const lengths = parts.map(parseLength).filter(Boolean);
  const color = parts.find((part) => !parseLength(part)) ?? '';
  const x = lengths[0]?.number ?? 0;
  const y = lengths[1]?.number ?? 0;
  const blur = lengths[2]?.number ?? 0;
  const spread = lengths[3]?.number ?? 0;
  const none = x === 0 && y === 0 && blur === 0 && spread === 0 && color === 'transparent';
  return { none, x, y, blur, spread, color };
}

/**
 * Normaliza un color hexadecimal de 3 o 6 digitos a formato largo en minusculas (#rrggbb).
 */
export function normalizeHex(value) {
  const clean = String(value ?? '').trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return clean;
}

/**
 * Devuelve las funciones de gradiente CSS detectadas en una hoja.
 */
export function findGradients(css) {
  const clean = stripCssComments(css ?? '');
  return [...clean.matchAll(/(?:repeating-)?(?:linear|radial|conic)-gradient\s*\(/gi)].map((m) => m[0]);
}
