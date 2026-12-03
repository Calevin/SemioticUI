// @vitest-environment node
// Verificacion visual y de contraste de .sm-btn (006-RF-07 a 006-RF-12, 006-CL-02, 006-CL-06)
import { describe, expect, test } from 'vitest';
import {
  COMPONENT_LAYER,
  contrastRatio,
  findRule,
  isHexColor,
  listMerged,
  loadSheetModel,
  loadThemes,
  parseLength,
  parseShadow,
  parseStroke,
  resolveScopedValue,
} from './helpers.js';

const model = loadSheetModel('buttons.css');
const themes = loadThemes();
const rule = (selector, context = [COMPONENT_LAYER]) => findRule(model, selector, context) ?? new Map();

const BASE = '.sm-btn';
const HOVER = ".sm-btn:hover:not(:disabled, [aria-disabled='true'])";
const ACTIVE = ".sm-btn:active:not(:disabled, [aria-disabled='true'])";
const DISABLED = ".sm-btn:disabled, .sm-btn[aria-disabled='true']";
const GHOST = '.sm-btn--ghost';
const GHOST_ACTIVE = ".sm-btn--ghost:active:not(:disabled, [aria-disabled='true'])";
const SM = '.sm-btn--sm';
const REDUCED = '@media (prefers-reduced-motion: reduce)';

describe('button base geometry and typography (006-RF-07, 006-CL-02)', () => {
  test('declares 3px solid border and 4px hard shadow at rest', () => {
    const base = rule(BASE);
    const border = parseStroke(resolveScopedValue(base.get('border'), [base], themes.light));
    const shadow = parseShadow(resolveScopedValue(base.get('box-shadow'), [base], themes.light));
    expect(border.width?.number === 3 && border.style === 'solid', 'btn-geometry-invalid: border must be 3px solid').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 4 && shadow.y === 4, 'btn-geometry-invalid: shadow must be 4px hard').toBe(true);
  });

  test('uses monospaced uppercase typography with weight >= 700 and letter-spacing in [0.04em, 0.08em]', () => {
    const base = rule(BASE);
    expect(base.get('font-family'), 'btn-geometry-invalid: font-family').toBe('var(--sm-font-mono)');
    expect(base.get('text-transform'), 'btn-geometry-invalid: text-transform').toBe('uppercase');
    expect(Number(base.get('font-weight')), 'btn-geometry-invalid: font-weight').toBeGreaterThanOrEqual(700);
    const spacing = parseLength(base.get('letter-spacing') ?? '');
    expect(spacing?.unit === 'em' && spacing.number >= 0.04 && spacing.number <= 0.08, 'btn-geometry-invalid: letter-spacing').toBe(true);
  });

  test('applies equally to <button> and <a> without tag-qualified selectors (006-CL-02)', () => {
    for (const entry of listMerged(model)) {
      expect(/\b(?:button|a)\.sm-btn/.test(entry.selector), `btn-geometry-invalid: tag selector ${entry.selector}`).toBe(false);
    }
    expect(rule(BASE).get('text-decoration'), 'btn-geometry-invalid: text-decoration for links').toBe('none');
  });
});

describe('small button variant (006-RF-08)', () => {
  test('declares 2px border width and 2px hard shadow at rest', () => {
    const sm = rule(SM);
    const width = parseLength(resolveScopedValue(sm.get('border-width'), [rule(BASE), sm], themes.light));
    const shadow = parseShadow(resolveScopedValue(sm.get('box-shadow'), [rule(BASE), sm], themes.light));
    expect(width?.number === 2 && width?.unit === 'px', 'btn-sm-invalid: border-width must be 2px').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 2 && shadow.y === 2, 'btn-sm-invalid: shadow must be 2px hard').toBe(true);
  });
});

describe('tactile hover, active and reduced-motion (006-RF-09, 006-CL-06)', () => {
  test('hover elevates (-1px, -1px) with 6px hard shadow', () => {
    const hover = rule(HOVER);
    const shadow = parseShadow(resolveScopedValue(hover.get('box-shadow'), [rule(BASE), hover], themes.light));
    expect(hover.get('transform'), 'btn-interaction-invalid: hover transform').toBe('translate(-1px, -1px)');
    expect(shadow.blur === 0 && shadow.x === 6 && shadow.y === 6, 'btn-interaction-invalid: hover shadow').toBe(true);
  });

  test('active presses partially (2px, 2px) with 2px hard shadow', () => {
    const active = rule(ACTIVE);
    const shadow = parseShadow(resolveScopedValue(active.get('box-shadow'), [rule(BASE), active], themes.light));
    expect(active.get('transform'), 'btn-interaction-invalid: active transform').toBe('translate(2px, 2px)');
    expect(shadow.blur === 0 && shadow.x === 2 && shadow.y === 2, 'btn-interaction-invalid: active shadow').toBe(true);
  });

  test('prefers-reduced-motion removes transitions and hover/active transforms (006-CL-06)', () => {
    const reducedBase = rule(BASE, [COMPONENT_LAYER, REDUCED]);
    const reducedStates = rule(`${HOVER}, ${ACTIVE}`, [COMPONENT_LAYER, REDUCED]);
    expect(reducedBase.get('transition'), 'btn-reduced-motion-invalid: transition').toBe('none');
    expect(reducedStates.get('transform'), 'btn-reduced-motion-invalid: transform').toBe('none');
  });
});

describe('ghost button variant (006-RF-10)', () => {
  test('uses 2px dashed border, no shadow at rest and suppresses active press shift', () => {
    const ghost = rule(GHOST);
    const width = parseLength(resolveScopedValue(ghost.get('border-width'), [rule(BASE), ghost], themes.light));
    const shadow = parseShadow(resolveScopedValue(ghost.get('box-shadow'), [rule(BASE), ghost], themes.light));
    const ghostActive = rule(GHOST_ACTIVE);
    expect(width?.number === 2 && width?.unit === 'px', 'btn-ghost-invalid: border-width must be 2px').toBe(true);
    expect(ghost.get('border-style'), 'btn-ghost-invalid: border-style must be dashed').toBe('dashed');
    expect(shadow.none, 'btn-ghost-invalid: shadow must be none at rest').toBe(true);
    expect(ghostActive.get('transform'), 'btn-ghost-invalid: active transform must be none').toBe('none');
  });

  test('meets >= 4.5:1 text contrast on canvas, panel and surface in both themes', () => {
    const base = rule(BASE);
    const ghost = rule(GHOST);
    for (const [themeName, theme] of Object.entries(themes)) {
      const fg = resolveScopedValue(base.get('color'), [base, ghost], theme);
      for (const bgToken of ['--sm-bg-canvas', '--sm-bg-panel', '--sm-bg-surface']) {
        const bg = resolveScopedValue(`var(${bgToken})`, [], theme);
        expect(contrastRatio(fg, bg) >= 4.5, `btn-ghost-invalid: contrast on ${bgToken} in ${themeName}`).toBe(true);
      }
    }
  });
});

describe('color variants contrast and primary vs danger distinction (006-RF-11)', () => {
  const VARIANTS = ['default', 'primary', 'info', 'success', 'warning', 'danger'];

  test.each(VARIANTS)('variant %s reaches >= 4.5:1 contrast in rest and hover in both themes', (variant) => {
    const base = rule(BASE);
    const varRule = variant === 'default' ? new Map() : rule(`.sm-btn--${variant}`);
    const varHover = variant === 'default' ? new Map() : rule(`.sm-btn--${variant}:hover:not(:disabled, [aria-disabled='true'])`);
    for (const [themeName, theme] of Object.entries(themes)) {
      const fg = resolveScopedValue(base.get('color'), [base, varRule], theme);
      const bg = resolveScopedValue(base.get('background-color'), [base, varRule], theme);
      const hoverBg = resolveScopedValue(base.get('background-color'), [base, varRule, varHover], theme);
      expect(isHexColor(fg) && isHexColor(bg), `btn-contrast-invalid: unresolved ${variant} in ${themeName}`).toBe(true);
      expect(contrastRatio(fg, bg) >= 4.5, `btn-contrast-invalid: ${variant} rest in ${themeName}`).toBe(true);
      expect(contrastRatio(fg, hoverBg) >= 4.5, `btn-contrast-invalid: ${variant} hover in ${themeName}`).toBe(true);
    }
  });

  test('primary background differs from danger background in both themes', () => {
    const base = rule(BASE);
    const primary = rule('.sm-btn--primary');
    const danger = rule('.sm-btn--danger');
    for (const [themeName, theme] of Object.entries(themes)) {
      const pBg = resolveScopedValue(base.get('background-color'), [base, primary], theme).toLowerCase();
      const dBg = resolveScopedValue(base.get('background-color'), [base, danger], theme).toLowerCase();
      expect(pBg, `btn-contrast-invalid: primary equals danger in ${themeName}`).not.toBe(dBg);
    }
  });
});

describe('disabled button WCAG behavior (006-RF-12)', () => {
  test('removes hard shadow, uses not-allowed cursor and opacity in [0.4, 0.6]', () => {
    const disabled = rule(DISABLED);
    const shadow = parseShadow(resolveScopedValue(disabled.get('box-shadow'), [rule(BASE), disabled], themes.light));
    const opacity = Number(disabled.get('opacity'));
    expect(shadow.none, 'btn-disabled-invalid: shadow must be none').toBe(true);
    expect(disabled.get('cursor'), 'btn-disabled-invalid: cursor must be not-allowed').toBe('not-allowed');
    expect(opacity >= 0.4 && opacity <= 0.6, 'btn-disabled-invalid: opacity must be between 0.4 and 0.6').toBe(true);
  });

  test('hover and active selectors explicitly exclude :disabled and aria-disabled', () => {
    expect(findRule(model, HOVER), 'btn-disabled-invalid: hover rule must exclude disabled').toBeDefined();
    expect(findRule(model, ACTIVE), 'btn-disabled-invalid: active rule must exclude disabled').toBeDefined();
  });
});
