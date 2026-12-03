// @vitest-environment node
// Verificacion visual y de contraste de .sm-card y .sm-code-tag (006-RF-13 a 006-RF-16, 006-CL-04)
import { describe, expect, test } from 'vitest';
import {
  BASE_LAYER,
  COMPONENT_LAYER,
  contrastRatio,
  findRule,
  isHexColor,
  loadSheetModel,
  loadThemes,
  normalizeHex,
  parseLength,
  parseShadow,
  parseStroke,
  resolveScopedValue,
} from './helpers.js';

const cardsModel = loadSheetModel('cards.css');
const baseModel = loadSheetModel('base.css');
const themes = loadThemes();

const cardRule = (selector) => findRule(cardsModel, selector, [COMPONENT_LAYER]) ?? new Map();
const tagRule = () => findRule(baseModel, '.sm-code-tag', [BASE_LAYER]) ?? new Map();

describe('card surface, border and hard shadow (006-RF-13)', () => {
  test('uses principal white surface in light theme, 3px solid border, 4px hard shadow and 0px radius', () => {
    const card = cardRule('.sm-card');
    const bgLight = normalizeHex(resolveScopedValue(card.get('background-color'), [card], themes.light));
    const border = parseStroke(resolveScopedValue(card.get('border'), [card], themes.light));
    const shadow = parseShadow(resolveScopedValue(card.get('box-shadow'), [card], themes.light));
    const radius = parseLength(resolveScopedValue(card.get('border-radius'), [card], themes.light));

    expect(bgLight, 'card-surface-invalid: light surface must be #ffffff').toBe('#ffffff');
    expect(border.width?.number === 3 && border.style === 'solid', 'card-surface-invalid: border must be 3px solid').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 4 && shadow.y === 4, 'card-surface-invalid: shadow must be 4px hard').toBe(true);
    expect(radius?.number === 0, 'card-surface-invalid: radius must be 0px').toBe(true);
  });

  test('card body text achieves >= 4.5:1 contrast in both themes', () => {
    const card = cardRule('.sm-card');
    for (const [themeName, theme] of Object.entries(themes)) {
      const fg = resolveScopedValue(card.get('color'), [card], theme);
      const bg = resolveScopedValue(card.get('background-color'), [card], theme);
      expect(contrastRatio(fg, bg) >= 4.5, `card-surface-invalid: body contrast in ${themeName}`).toBe(true);
    }
  });
});

describe('card header, footer, title and body-only edge case (006-RF-14, 006-CL-04)', () => {
  test('default header and footer use secondary surface distinct from body with >= 2px solid dividers', () => {
    const card = cardRule('.sm-card');
    const header = cardRule('.sm-card-header');
    const footer = cardRule('.sm-card-footer');

    for (const [themeName, theme] of Object.entries(themes)) {
      const bodyBg = normalizeHex(resolveScopedValue(card.get('background-color'), [card], theme));
      const headerBg = normalizeHex(resolveScopedValue(header.get('background-color'), [card, header], theme));
      const footerBg = normalizeHex(resolveScopedValue(footer.get('background-color'), [card, footer], theme));
      expect(headerBg, `card-sections-invalid: header must differ from body in ${themeName}`).not.toBe(bodyBg);
      expect(footerBg, `card-sections-invalid: footer must differ from body in ${themeName}`).not.toBe(bodyBg);
    }

    const headerDivider = parseStroke(resolveScopedValue(header.get('border-block-end'), [card, header], themes.light));
    const footerDivider = parseStroke(resolveScopedValue(footer.get('border-block-start'), [card, footer], themes.light));
    expect(headerDivider.style === 'solid' && headerDivider.width?.number >= 2, 'card-sections-invalid: header divider').toBe(true);
    expect(footerDivider.style === 'solid' && footerDivider.width?.number >= 2, 'card-sections-invalid: footer divider').toBe(true);
  });

  test('card title uses monospaced uppercase typography with weight >= 700', () => {
    const title = cardRule('.sm-card-title');
    expect(title.get('font-family'), 'card-sections-invalid: title font-family').toBe('var(--sm-font-mono)');
    expect(title.get('text-transform'), 'card-sections-invalid: title text-transform').toBe('uppercase');
    expect(Number(title.get('font-weight')), 'card-sections-invalid: title font-weight').toBeGreaterThanOrEqual(700);
  });

  test('card body declares no stray divider borders when header and footer are omitted (006-CL-04)', () => {
    const body = cardRule('.sm-card-body');
    for (const prop of body.keys()) {
      expect(prop.startsWith('border'), `card-sections-invalid: body declares ${prop}`).toBe(false);
    }
  });
});

describe('card semantic variants with filled header and compact modifier (006-RF-15)', () => {
  const VARIANTS = [
    ['info', '--sm-color-info'],
    ['success', '--sm-color-success'],
    ['warning', '--sm-color-warning'],
    ['danger', '--sm-color-danger'],
  ];

  test.each(VARIANTS)('variant %s fills header with %s and achieves >= 4.5:1 contrast in both themes', (variant, token) => {
    const card = cardRule('.sm-card');
    const header = cardRule('.sm-card-header');
    const mod = cardRule(`.sm-card--${variant}`);

    for (const [themeName, theme] of Object.entries(themes)) {
      const expectedBg = normalizeHex(resolveScopedValue(`var(${token})`, [], theme));
      const headerBg = normalizeHex(resolveScopedValue(header.get('background-color'), [card, mod, header], theme));
      const headerFg = normalizeHex(resolveScopedValue(header.get('color'), [card, mod, header], theme));
      expect(headerBg, `card-variant-invalid: ${variant} header bg in ${themeName}`).toBe(expectedBg);
      expect(isHexColor(headerFg), `card-variant-invalid: ${variant} header fg in ${themeName}`).toBe(true);
      expect(contrastRatio(headerFg, headerBg) >= 4.5, `card-variant-invalid: ${variant} contrast in ${themeName}`).toBe(true);
    }
  });

  test('compact variant reduces padding without altering card border or shadow', () => {
    const compact = cardRule('.sm-card--compact .sm-card-header, .sm-card--compact .sm-card-body, .sm-card--compact .sm-card-footer');
    expect(compact.get('padding-block'), 'card-compact-invalid: padding-block').toBe('var(--sm-space-2)');
    expect(compact.get('padding-inline'), 'card-compact-invalid: padding-inline').toBe('var(--sm-space-3)');
    expect(compact.has('border'), 'card-compact-invalid: must not override border').toBe(false);
    expect(compact.has('box-shadow'), 'card-compact-invalid: must not override box-shadow').toBe(false);
  });
});

describe('code tag stamp styling and contrast (006-RF-16)', () => {
  test('declares 2px solid border, 2px hard shadow and 0px radius', () => {
    const tag = tagRule();
    const border = parseStroke(resolveScopedValue(tag.get('border'), [tag], themes.light));
    const shadow = parseShadow(resolveScopedValue(tag.get('box-shadow'), [tag], themes.light));
    const radius = parseLength(resolveScopedValue(tag.get('border-radius'), [tag], themes.light));

    expect(border.width?.number === 2 && border.style === 'solid', 'code-tag-invalid: border must be 2px solid').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 2 && shadow.y === 2, 'code-tag-invalid: shadow must be 2px hard').toBe(true);
    expect(radius?.number === 0, 'code-tag-invalid: radius must be 0px').toBe(true);
  });

  test('uses monospaced uppercase typography >= 700 with letter-spacing in [0.04em, 0.08em]', () => {
    const tag = tagRule();
    expect(tag.get('font-family'), 'code-tag-invalid: font-family').toBe('var(--sm-font-mono)');
    expect(tag.get('text-transform'), 'code-tag-invalid: text-transform').toBe('uppercase');
    expect(Number(tag.get('font-weight')), 'code-tag-invalid: font-weight').toBeGreaterThanOrEqual(700);
    const spacing = parseLength(tag.get('letter-spacing') ?? '');
    expect(spacing?.unit === 'em' && spacing.number >= 0.04 && spacing.number <= 0.08, 'code-tag-invalid: letter-spacing').toBe(true);
  });

  test('achieves >= 4.5:1 contrast in both light and dark themes', () => {
    const tag = tagRule();
    for (const [themeName, theme] of Object.entries(themes)) {
      const fg = resolveScopedValue(tag.get('color'), [tag], theme);
      const bg = resolveScopedValue(tag.get('background-color'), [tag], theme);
      expect(contrastRatio(fg, bg) >= 4.5, `code-tag-invalid: contrast in ${themeName}`).toBe(true);
    }
  });
});
