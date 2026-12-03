// @vitest-environment node
// Verificacion de tokens, superficies, acentos, geometria y tema oscuro (006-RF-01 a 006-RF-05)
import { describe, expect, test } from 'vitest';
import { parseTokenSheet } from '../../tools/design-doc/css-model.js';
import {
  contrastRatio,
  findGradients,
  isHexColor,
  loadThemes,
  normalizeHex,
  parseLength,
  parseShadow,
  readSheetCss,
  referencedTokens,
  resolveValue,
} from './helpers.js';

const COMPONENT_SHEETS = ['base.css', 'buttons.css', 'cards.css', 'sidebar.css'];
const tokensCss = readSheetCss('tokens.css');
const rawThemes = parseTokenSheet(tokensCss);
const themes = loadThemes();

function resolveHex(token, theme) {
  return normalizeHex(resolveValue(`var(${token})`, theme));
}

describe('light surface hierarchy and carbon ink (006-RF-01)', () => {
  test('defines the four stepped warm industrial paper surfaces and carbon ink', () => {
    expect(resolveHex('--sm-bg-canvas', themes.light), 'surface-hierarchy-invalid: canvas').toBe('#ece7de');
    expect(resolveHex('--sm-bg-panel', themes.light), 'surface-hierarchy-invalid: panel').toBe('#f4efe6');
    expect(resolveHex('--sm-bg-surface-subtle', themes.light), 'surface-hierarchy-invalid: surface-subtle').toBe('#faf8f5');
    expect(resolveHex('--sm-bg-surface', themes.light), 'surface-hierarchy-invalid: surface').toBe('#ffffff');
    expect(resolveHex('--sm-text-primary', themes.light), 'surface-hierarchy-invalid: text-primary').toBe('#111111');
    expect(resolveHex('--sm-border-color', themes.light), 'surface-hierarchy-invalid: border-color').toBe('#111111');
  });

  test('ensures all light surfaces meet at least 4.5:1 contrast with primary text', () => {
    const fg = resolveHex('--sm-text-primary', themes.light);
    for (const bgToken of ['--sm-bg-canvas', '--sm-bg-panel', '--sm-bg-surface-subtle', '--sm-bg-surface', '--sm-bg-surface-muted']) {
      const bg = resolveHex(bgToken, themes.light);
      expect(isHexColor(bg), `surface-hierarchy-invalid: ${bgToken} is not hex`).toBe(true);
      expect(contrastRatio(fg, bg) >= 4.5, `surface-hierarchy-invalid: ${bgToken} contrast`).toBe(true);
    }
  });
});

describe('semantic accents and primary distinction (006-RF-02)', () => {
  test('defines saturated semantic accents for danger, warning, success and info', () => {
    expect(resolveHex('--sm-color-danger', themes.light), 'semantic-accent-invalid: danger').toBe('#dc2626');
    expect(resolveHex('--sm-color-danger-hover', themes.light), 'semantic-accent-invalid: danger-hover').toBe('#991b1b');
    expect(resolveHex('--sm-color-warning', themes.light), 'semantic-accent-invalid: warning').toBe('#f59e0b');
    expect(resolveHex('--sm-color-success', themes.light), 'semantic-accent-invalid: success').toBe('#15803d');
    expect(resolveHex('--sm-color-info', themes.light), 'semantic-accent-invalid: info').toBe('#2563eb');
  });

  test('keeps primary (inverse) visually distinct from danger and warning in both themes', () => {
    for (const [name, theme] of Object.entries(themes)) {
      const primaryBg = resolveHex('--sm-bg-inverse', theme);
      const dangerBg = resolveHex('--sm-color-danger', theme);
      const warningBg = resolveHex('--sm-color-warning', theme);
      expect(primaryBg, `semantic-accent-invalid: primary equals danger in ${name}`).not.toBe(dangerBg);
      expect(primaryBg, `semantic-accent-invalid: primary equals warning in ${name}`).not.toBe(warningBg);
    }
  });

  test('defines Tier 2 foreground tokens for every semantic accent with >= 4.5:1 contrast', () => {
    for (const variant of ['info', 'success', 'warning', 'danger']) {
      const fgToken = `--sm-color-${variant}-fg`;
      expect(themes.light.has(fgToken), `semantic-accent-invalid: missing ${fgToken}`).toBe(true);
      for (const [themeName, theme] of Object.entries(themes)) {
        const fg = resolveHex(fgToken, theme);
        const bg = resolveHex(`--sm-color-${variant}`, theme);
        const hoverBg = resolveHex(`--sm-color-${variant}-hover`, theme);
        expect(contrastRatio(fg, bg) >= 4.5, `semantic-accent-invalid: ${variant} rest contrast in ${themeName}`).toBe(true);
        expect(contrastRatio(fg, hoverBg) >= 4.5, `semantic-accent-invalid: ${variant} hover contrast in ${themeName}`).toBe(true);
      }
    }
  });
});

describe('geometry tokens: radius, borders and hard shadows (006-RF-03)', () => {
  test('declares 0px radius and constitutional border widths (2px standard, 3px heavy)', () => {
    const radius = parseLength(resolveValue('var(--sm-radius)', themes.light));
    const standard = parseLength(resolveValue('var(--sm-border-width)', themes.light));
    const heavy = parseLength(resolveValue('var(--sm-border-width-heavy)', themes.light));
    expect(radius?.number === 0, 'geometry-token-invalid: radius must be 0').toBe(true);
    expect(standard?.number === 2 && standard?.unit === 'px', 'geometry-token-invalid: border-width must be 2px').toBe(true);
    expect(heavy?.number === 3 && heavy?.unit === 'px', 'geometry-token-invalid: border-width-heavy must be 3px').toBe(true);
  });

  test('declares hard shadows (2px, 4px, 6px) with zero blur in both themes', () => {
    const expected = [
      ['--sm-shadow-sm', 2],
      ['--sm-shadow-md', 4],
      ['--sm-shadow-lg', 6],
    ];
    for (const [themeName, theme] of Object.entries(themes)) {
      for (const [token, offset] of expected) {
        const shadow = parseShadow(resolveValue(`var(${token})`, theme));
        expect(shadow.blur === 0, `geometry-token-invalid: ${token} blur in ${themeName}`).toBe(true);
        expect(shadow.x === offset && shadow.y === offset, `geometry-token-invalid: ${token} offset in ${themeName}`).toBe(true);
      }
    }
  });
});

describe('dark theme Tier 2 isolation and contrast (006-RF-04)', () => {
  test('redefines only Tier 2 tokens in dark theme (never --sm-palette-*)', () => {
    expect(rawThemes.dark.size, 'dark-theme-invalid: empty dark theme').toBeGreaterThan(0);
    for (const token of rawThemes.dark.keys()) {
      expect(token.startsWith('--sm-palette-'), `dark-theme-invalid: Tier 1 redefined ${token}`).toBe(false);
    }
  });

  test('steps dark surfaces distinctly and satisfies >= 4.5:1 text contrast', () => {
    const surfaceTokens = ['--sm-bg-canvas', '--sm-bg-panel', '--sm-bg-surface', '--sm-bg-surface-subtle', '--sm-bg-surface-muted'];
    const resolved = surfaceTokens.map((t) => resolveHex(t, themes.dark));
    expect(new Set(resolved).size, 'dark-theme-invalid: dark surfaces must be distinct').toBe(surfaceTokens.length);

    const fg = resolveHex('--sm-text-primary', themes.dark);
    for (const bg of resolved) {
      expect(contrastRatio(fg, bg) >= 4.5, `dark-theme-invalid: contrast ${fg} on ${bg}`).toBe(true);
    }
    const invFg = resolveHex('--sm-text-inverse', themes.dark);
    const invBg = resolveHex('--sm-bg-inverse', themes.dark);
    expect(contrastRatio(invFg, invBg) >= 4.5, 'dark-theme-invalid: inverse contrast').toBe(true);
  });
});

describe('component stylesheets consume only Tier 2 tokens without gradients (006-RF-05)', () => {
  test('no component stylesheet references --sm-palette-* or literal hex colors', () => {
    for (const sheet of COMPONENT_SHEETS) {
      const css = readSheetCss(sheet);
      for (const token of referencedTokens(css)) {
        expect(token.startsWith('--sm-palette-'), `tier1-or-gradient-forbidden: ${sheet} uses ${token}`).toBe(false);
      }
      expect(/#[0-9a-f]{3,8}\b/i.test(css), `tier1-or-gradient-forbidden: literal hex in ${sheet}`).toBe(false);
    }
  });

  test('no public stylesheet in src/css declares CSS gradients', () => {
    for (const sheet of ['tokens.css', ...COMPONENT_SHEETS]) {
      const gradients = findGradients(readSheetCss(sheet));
      expect(gradients, `tier1-or-gradient-forbidden: gradient in ${sheet}`).toEqual([]);
    }
  });
});
