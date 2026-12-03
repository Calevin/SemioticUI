// @vitest-environment happy-dom
// Verificacion visual de <semiotic-alert> y .sm-sidebar (006-RF-17 a 006-RF-20, 006-CL-01, 006-CL-03, 006-CL-05)
import { describe, expect, test } from 'vitest';
import { registerSemioticAlert } from '../../src/components/semiotic-alert.js';
import {
  COMPONENT_LAYER,
  contrastRatio,
  findRule,
  isHexColor,
  loadAlertStyleModel,
  loadSheetModel,
  loadThemes,
  parseLength,
  parseShadow,
  parseStroke,
  resolveScopedValue,
} from './helpers.js';

const alertModel = loadAlertStyleModel();
const sidebarModel = loadSheetModel('sidebar.css');
const themes = loadThemes();

const alertBase = (selector) => findRule(alertModel, selector, ['@layer base']) ?? new Map();
const alertVariant = (variant) =>
  variant === 'info' ? new Map() : findRule(alertModel, `:host([variant='${variant}'])`, ['@layer variants']) ?? new Map();
const sidebarRule = (selector) => findRule(sidebarModel, selector, [COMPONENT_LAYER]) ?? new Map();

describe('semiotic-alert Shadow DOM geometry and typography (006-RF-17, 006-RF-18)', () => {
  test('declares 3px outer border, 4px hard shadow and 6px-8px solid accent stripe', () => {
    const host = alertBase(':host');
    const alert = alertBase('.alert');
    const border = parseStroke(resolveScopedValue(alert.get('border'), [host, alert], themes.light));
    const stripe = parseStroke(resolveScopedValue(alert.get('border-inline-start'), [host, alert], themes.light));
    const shadow = parseShadow(resolveScopedValue(alert.get('box-shadow'), [host, alert], themes.light));
    const radius = parseLength(resolveScopedValue(alert.get('border-radius'), [host, alert], themes.light));

    expect(border.width?.number === 3 && border.style === 'solid', 'alert-visual-invalid: outer border must be 3px solid').toBe(true);
    expect(stripe.style === 'solid' && stripe.width?.number >= 6 && stripe.width?.number <= 8, 'alert-visual-invalid: stripe must be 6px-8px solid').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 4 && shadow.y === 4, 'alert-visual-invalid: shadow must be 4px hard').toBe(true);
    expect(radius?.number === 0, 'alert-visual-invalid: radius must be 0px').toBe(true);
  });

  test('renders badge, code and heading in monospaced uppercase with weight >= 700', () => {
    for (const selector of ['.badge', '.code', '.heading']) {
      const decls = alertBase(selector);
      expect(decls.get('font-family'), `alert-visual-invalid: ${selector} font-family`).toBe('var(--_alert-font-mono)');
      expect(decls.get('text-transform'), `alert-visual-invalid: ${selector} text-transform`).toBe('uppercase');
      expect(Number(decls.get('font-weight')), `alert-visual-invalid: ${selector} font-weight`).toBeGreaterThanOrEqual(700);
    }
  });

  test('close button uses 2px solid border and solid focus-visible outline without blur', () => {
    const host = alertBase(':host');
    const closeBtn = alertBase('.close-btn');
    const closeFocus = alertBase('.close-btn:focus-visible');
    const border = parseStroke(resolveScopedValue(closeBtn.get('border'), [host, closeBtn], themes.light));
    const focus = parseStroke(resolveScopedValue(closeFocus.get('outline'), [host, closeFocus], themes.light));

    expect(border.width?.number === 2 && border.style === 'solid', 'alert-visual-invalid: close button border must be 2px solid').toBe(true);
    expect(focus.style === 'solid' && focus.width?.number >= 2, 'alert-visual-invalid: close button focus outline').toBe(true);
  });

  test('normalizes missing or invalid variant to info at runtime (006-CL-05)', () => {
    registerSemioticAlert();
    const el = document.createElement('semiotic-alert');
    document.body.append(el);
    expect(el.variant, 'alert-visual-invalid: missing variant').toBe('info');
    el.setAttribute('variant', 'unknown-state');
    expect(el.variant, 'alert-visual-invalid: invalid variant').toBe('info');
    expect(el.shadowRoot.querySelector('.badge').textContent, 'alert-visual-invalid: normalized badge').toBe('INFO');
    el.remove();
  });
});

describe('semiotic-alert Shadow DOM fallbacks without external tokens (006-CL-01)', () => {
  const emptyTheme = new Map();

  test('falls back to updated light palette, 3px border, 0px radius and hard shadow', () => {
    const host = alertBase(':host');
    const alert = alertBase('.alert');
    expect(resolveScopedValue(host.get('--_alert-bg'), [host], emptyTheme).toLowerCase(), 'alert-fallback-invalid: bg').toBe('#ffffff');
    expect(resolveScopedValue(host.get('--_alert-fg'), [host], emptyTheme).toLowerCase(), 'alert-fallback-invalid: fg').toBe('#111111');
    expect(resolveScopedValue(host.get('--_alert-accent'), [host], emptyTheme).toLowerCase(), 'alert-fallback-invalid: info accent').toBe('#2563eb');
    expect(resolveScopedValue(host.get('--_alert-border-width'), [host], emptyTheme), 'alert-fallback-invalid: border width').toBe('3px');
    const shadow = parseShadow(resolveScopedValue(alert.get('box-shadow'), [host, alert], emptyTheme));
    expect(shadow.blur === 0 && shadow.x === 4 && shadow.y === 4, 'alert-fallback-invalid: shadow').toBe(true);
  });

  test.each([
    ['success', '#15803d', '#ffffff'],
    ['warning', '#f59e0b', '#111111'],
    ['danger', '#dc2626', '#ffffff'],
  ])('variant %s falls back to %s accent and %s text', (variant, expectedAccent, expectedFg) => {
    const host = alertBase(':host');
    const mod = alertVariant(variant);
    expect(resolveScopedValue('var(--_alert-accent)', [host, mod], emptyTheme).toLowerCase(), `alert-fallback-invalid: ${variant} accent`).toBe(expectedAccent);
    expect(resolveScopedValue('var(--_alert-accent-fg)', [host, mod], emptyTheme).toLowerCase(), `alert-fallback-invalid: ${variant} fg`).toBe(expectedFg);
  });
});

describe('semiotic-alert contrast across all variants and themes (006-RF-17, 006-RF-18)', () => {
  test.each(['info', 'success', 'warning', 'danger'])('variant %s reaches >= 4.5:1 on badge, code, body and close button in both themes', (variant) => {
    const host = alertBase(':host');
    const mod = alertVariant(variant);
    const scope = [host, mod];

    for (const [themeName, theme] of Object.entries(themes)) {
      const bg = resolveScopedValue('var(--_alert-bg)', scope, theme);
      const fg = resolveScopedValue('var(--_alert-fg)', scope, theme);
      const accent = resolveScopedValue('var(--_alert-accent)', scope, theme);
      const accentFg = resolveScopedValue('var(--_alert-accent-fg)', scope, theme);
      const accentSurface = resolveScopedValue('var(--_alert-accent-surface)', scope, theme);

      expect(isHexColor(bg) && isHexColor(fg) && isHexColor(accent) && isHexColor(accentFg) && isHexColor(accentSurface), `alert-contrast-invalid: unresolved ${variant} in ${themeName}`).toBe(true);
      expect(contrastRatio(fg, bg) >= 4.5, `alert-contrast-invalid: body ${variant} in ${themeName}`).toBe(true);
      expect(contrastRatio(accentFg, accent) >= 4.5, `alert-contrast-invalid: badge/close-hover ${variant} in ${themeName}`).toBe(true);
      expect(contrastRatio(fg, accentSurface) >= 4.5, `alert-contrast-invalid: code/close-rest ${variant} in ${themeName}`).toBe(true);
    }
  });
});

describe('sidebar industrial refactor (006-RF-19, 006-RF-20, 006-CL-03)', () => {
  test('uses structural panel surface (#f4efe6 light), 3px perimeter border and 4px hard shadow', () => {
    const sidebar = sidebarRule('.sm-sidebar');
    const bgLight = resolveScopedValue(sidebar.get('background-color'), [sidebar], themes.light).toLowerCase();
    const border = parseStroke(resolveScopedValue(sidebar.get('border'), [sidebar], themes.light));
    const shadow = parseShadow(resolveScopedValue(sidebar.get('box-shadow'), [sidebar], themes.light));

    expect(bgLight, 'sidebar-visual-invalid: panel surface must be #f4efe6').toBe('#f4efe6');
    expect(border.width?.number === 3 && border.style === 'solid', 'sidebar-visual-invalid: border must be 3px solid').toBe(true);
    expect(shadow.blur === 0 && shadow.x === 4 && shadow.y === 4, 'sidebar-visual-invalid: shadow must be 4px hard').toBe(true);
  });

  test('separates sidebar items with 2px solid borders and uses monospaced uppercase >= 700 typography', () => {
    const item = sidebarRule('.sm-sidebar-item');
    const divider = parseStroke(resolveScopedValue(item.get('border-block-end'), [item], themes.light));

    expect(divider.width?.number === 2 && divider.style === 'solid', 'sidebar-visual-invalid: item divider must be 2px solid').toBe(true);
    expect(item.get('font-family'), 'sidebar-visual-invalid: item font-family').toBe('var(--sm-font-mono)');
    expect(item.get('text-transform'), 'sidebar-visual-invalid: item text-transform').toBe('uppercase');
    expect(Number(item.get('font-weight')), 'sidebar-visual-invalid: item font-weight').toBeGreaterThanOrEqual(700);
  });

  test('preserves inverted active item with 6px-8px stripe and active+disabled combination (006-RF-20, 006-CL-03)', () => {
    const item = sidebarRule('.sm-sidebar-item');
    const stripeRule = sidebarRule(".sm-sidebar-item[aria-current='page']");
    const activeRule = sidebarRule(".sm-sidebar-item[aria-current='page']:not([aria-disabled='true'], :hover)");
    const disabledRule = sidebarRule(".sm-sidebar-item[aria-disabled='true']");

    const stripe = parseStroke(resolveScopedValue(item.get('border-inline-start'), [item], themes.light));
    expect(stripe.style === 'solid' && stripe.width?.number >= 6 && stripe.width?.number <= 8, 'sidebar-visual-invalid: stripe width').toBe(true);
    expect(stripeRule.get('border-inline-start-color'), 'sidebar-visual-invalid: active stripe color').toBe('var(--sm-color-warning)');
    expect(activeRule.get('background-color'), 'sidebar-visual-invalid: active bg').toBe('var(--sm-bg-inverse)');
    expect(activeRule.get('color'), 'sidebar-visual-invalid: active fg').toBe('var(--sm-text-inverse)');
    expect(disabledRule.get('color'), 'sidebar-visual-invalid: disabled fg').toBe('var(--sm-text-secondary)');
  });
});
