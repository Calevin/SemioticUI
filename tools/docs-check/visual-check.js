// Chequeo visual del sitio de documentacion (Spec 007): funcion pura sobre documentos ya parseados y docs.css
import { parseTokenSheet, stripCssComments } from '../design-doc/css-model.js';
import { deriveCatalog } from './site-model.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const text = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();

function splitTopLevel(str, sep) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of str) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === sep && depth === 0) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function findVarCall(value) {
  const start = value.indexOf('var(');
  if (start === -1) return null;
  let depth = 0;
  for (let i = start + 3; i < value.length; i += 1) {
    if (value[i] === '(') depth += 1;
    if (value[i] === ')') {
      depth -= 1;
      if (depth === 0) return { start, end: i + 1, inner: value.slice(start + 4, i) };
    }
  }
  return null;
}

function resolveValue(value, theme) {
  let result = String(value ?? '');
  for (let guard = 0; guard < 50; guard += 1) {
    const call = findVarCall(result);
    if (!call) return result.replace(/\s+/g, ' ').trim();
    const [name, ...fallback] = splitTopLevel(call.inner, ',');
    const token = name.trim();
    if (!theme.has(token) && fallback.length === 0) return result;
    const replacement = theme.has(token) ? theme.get(token) : fallback.join(',').trim();
    result = result.slice(0, call.start) + replacement + result.slice(call.end);
  }
  return result;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
  return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [hi, lo] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function isHex(val) {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(val ?? '').trim());
}

/**
 * Parsea reglas planas de docs.css (selector normalizado -> mapa de declaraciones fusionadas).
 */
export function parseDocsCss(css) {
  const clean = stripCssComments(css ?? '');
  const rules = new Map();
  for (const match of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const rawSelector = match[1].slice(match[1].lastIndexOf(';') + 1).trim().replace(/\s+/g, ' ');
    if (!rawSelector || rawSelector.startsWith('@')) continue;
    const decls = new Map();
    for (const chunk of splitTopLevel(match[2], ';')) {
      const colon = chunk.indexOf(':');
      if (colon === -1) continue;
      const prop = chunk.slice(0, colon).trim().toLowerCase();
      const val = chunk.slice(colon + 1).replace(/\s+/g, ' ').trim();
      if (prop) decls.set(prop, val);
    }
    for (const selector of rawSelector.split(',').map((s) => s.trim())) {
      if (!rules.has(selector)) rules.set(selector, new Map());
      const target = rules.get(selector);
      for (const [k, v] of decls) target.set(k, v);
    }
  }
  return rules;
}

function checkCss(docsCss, tokensCss, add) {
  const clean = stripCssComments(docsCss ?? '');
  const rules = parseDocsCss(clean);
  const { light, dark } = parseTokenSheet(tokensCss ?? '');
  const themes = { light, dark: new Map([...light, ...dark]) };

  // 007-RF-14: cero hex literales y cero tokens Tier 1 (--sm-palette-*) en docs.css
  if (/#[0-9a-f]{3,8}\b/i.test(clean)) {
    add('docs-css-tier2-invalid', 'css', 'docs.css contiene un color hexadecimal literal');
  }
  if (/--sm-palette-[a-z0-9-]+/i.test(clean)) {
    add('docs-css-tier2-invalid', 'css', 'docs.css referencia un token de paleta Tier 1');
  }

  const hazard = rules.get('.doc-hazard-bar');
  const hazardBg = hazard?.get('background') ?? hazard?.get('background-image') ?? '';
  if (!hazardBg.includes('repeating-linear-gradient') || !hazardBg.includes('--sm-color-warning') || !hazardBg.includes('--sm-color-warning-fg')) {
    add('docs-css-tier2-invalid', 'css', '.doc-hazard-bar debe usar repeating-linear-gradient con --sm-color-warning y --sm-color-warning-fg');
  }

  // 007-RF-01, 007-RF-02, 007-RF-07: ningun borde estructural >= 4px
  for (const [selector, decls] of rules) {
    for (const [prop, val] of decls) {
      if (!prop.startsWith('border')) continue;
      for (const match of val.matchAll(/\b(\d+(?:\.\d+)?)px\b/gi)) {
        if (Number(match[1]) >= 4) {
          add('docs-css-border-width-invalid', 'css', `${selector} declara ${prop}: ${val} (>= 4px)`);
        }
      }
    }
  }

  // 007-RF-03, 007-RF-14, 007-RF-15: contraste >= 4.5:1 en pares texto/fondo de docs.css en ambos temas
  for (const [selector, decls] of rules) {
    if (!decls.has('color') || !decls.has('background-color')) continue;
    for (const [themeName, theme] of Object.entries(themes)) {
      const fg = resolveValue(decls.get('color'), theme);
      const bg = resolveValue(decls.get('background-color'), theme);
      if (isHex(fg) && isHex(bg) && contrastRatio(fg, bg) < 4.5) {
        add('docs-contrast-invalid', 'css', `${selector} en ${themeName}: contraste ${contrastRatio(fg, bg).toFixed(2)} (${fg} sobre ${bg})`);
      }
    }
  }

  // 007-RF-16, 007-CL-03, 007-CL-04: responsividad de cabecera, metricas y scroll horizontal en snippets
  if (rules.get('.doc-header')?.get('flex-wrap') !== 'wrap') {
    add('responsive-rule-missing', 'css', '.doc-header debe declarar flex-wrap: wrap');
  }
  const metricsCols = rules.get('.doc-metrics')?.get('grid-template-columns') ?? '';
  if (!metricsCols.includes('auto-fit')) {
    add('responsive-rule-missing', 'css', '.doc-metrics debe usar grid-template-columns adaptable (auto-fit)');
  }
  if (rules.get('.doc-pre')?.get('overflow-x') !== 'auto') {
    add('responsive-rule-missing', 'css', '.doc-pre debe declarar overflow-x: auto');
  }
}

/**
 * Evalua todos los requisitos visuales de la Spec 007 sobre el sitio compilado y docs.css.
 */
export function checkDocsVisual({ pages, docsCss }, context) {
  const problems = [];
  const add = (code, url, detail) => problems.push({ code, url, detail });

  const { light } = parseTokenSheet(context.tokensCss ?? '');
  const expectedTokens = `${light.size}_ACTIVE`;
  const expectedComponents = `${String(deriveCatalog(context.design ?? '').length).padStart(2, '0')}_READY`;
  const expectedDeps = `${Object.keys(context.pkg?.dependencies ?? {}).length}_DEPS`;

  checkCss(docsCss, context.tokensCss, add);

  for (const page of pages ?? []) {
    const { url, document } = page;

    // 007-RF-01: bandas hazard superior e inferior no enfocables
    const topBar = document.querySelector('.doc-hazard-bar--top');
    const bottomBar = document.querySelector('.doc-hazard-bar--bottom');
    for (const [label, el] of [['top', topBar], ['bottom', bottomBar]]) {
      if (!el || el.getAttribute('aria-hidden') !== 'true' || el.matches(FOCUSABLE) || el.querySelector(FOCUSABLE)) {
        add('hazard-bar-missing', url, `falta banda hazard ${label} no enfocable con aria-hidden="true"`);
      }
    }

    // 007-RF-02: marco estructural .doc-shell
    const shell = document.querySelector('.doc-shell');
    if (!shell || !shell.querySelector('.sm-sidebar-layout.doc-layout')) {
      add('shell-missing', url, 'falta .doc-shell envolviendo .sm-sidebar-layout.doc-layout');
    }

    // 007-RF-03: indicador de ubicacion en cabecera industrial
    const locationEl = document.querySelector('header.doc-header [data-doc-location]');
    if (!locationEl || !text(locationEl)) {
      add('header-location-missing', url, 'falta [data-doc-location] no vacio en header.doc-header');
    }

    // 007-RF-04: bloque de identidad en el Sidebar
    const identity = document.querySelector('nav.sm-sidebar[data-doc-nav] .doc-sidebar-identity[data-doc-identity]');
    const svg = identity?.querySelector('svg');
    if (!identity || !svg || svg.hasAttribute('style') || !text(identity).includes('OPERATIONAL')) {
      add('sidebar-identity-missing', url, 'falta .doc-sidebar-identity[data-doc-identity] con SVG inline sin style y estado OPERATIONAL');
    }

    // 007-RF-05, 007-RF-06, 007-RF-07: portada Introduction
    if (url === '/') {
      const hero = document.querySelector('main [data-doc-hero]');
      const metricCards = [...(document.querySelectorAll('main [data-doc-metrics] .sm-card') ?? [])];
      const metricText = metricCards.map(text).join(' | ');
      if (
        !hero ||
        metricCards.length !== 3 ||
        !metricText.includes(expectedTokens) ||
        !metricText.includes(expectedComponents) ||
        !metricText.includes(expectedDeps)
      ) {
        add('hero-metrics-invalid', url, `hero o 3 metricas reales invalidas (esperadas: ${expectedTokens}, ${expectedComponents}, ${expectedDeps})`);
      }
      if (!document.querySelector('main .doc-section-header .doc-section-marker')) {
        add('section-header-missing', url, 'falta .doc-section-header con .doc-section-marker en Introduction');
      }
    }

    // 007-RF-07, 007-RF-08: Installation
    if (url === '/installation/') {
      if (!document.querySelector('main .doc-section-header .doc-section-marker')) {
        add('section-header-missing', url, 'falta .doc-section-header con .doc-section-marker en Installation');
      }
      const steps = [...document.querySelectorAll('main ol.doc-steps > li')];
      if (steps.length === 0 || steps.some((li) => !li.querySelector('figure.doc-code figcaption.doc-code-caption') || !li.querySelector('figure.doc-code pre.doc-pre code'))) {
        add('code-console-invalid', url, 'algun paso de Installation carece de consola figure.doc-code con figcaption.doc-code-caption y pre.doc-pre code');
      }
    }

    // 007-RF-09 a 007-RF-12: fichas de componentes
    if (url.startsWith('/components/')) {
      const sections = [...document.querySelectorAll('main section.doc-section')];
      if (sections.length === 0 || sections.some((s) => !s.querySelector('.doc-section-header .doc-section-marker'))) {
        add('section-header-missing', url, 'alguna seccion de la ficha carece de .doc-section-header con .doc-section-marker');
      }
      const previews = [...document.querySelectorAll('main .doc-preview')];
      if (previews.length === 0 || previews.some((p) => !p.closest('.doc-specimen[data-doc-specimen]')?.querySelector('.doc-specimen-bar'))) {
        add('specimen-frame-missing', url, 'alguna .doc-preview no esta envuelta en .doc-specimen[data-doc-specimen] con .doc-specimen-bar');
      }
      const pres = [...document.querySelectorAll('main pre.doc-pre')];
      if (pres.length === 0 || pres.some((pre) => !pre.closest('figure.doc-code')?.querySelector('figcaption.doc-code-caption'))) {
        add('code-console-invalid', url, 'algun snippet de la ficha no vive en figure.doc-code con figcaption.doc-code-caption');
      }
      if (url === '/components/interactive-alerts/') {
        const controls = document.querySelector('main .doc-controls');
        if (!controls?.querySelector('#restore-alerts') || !controls?.querySelector('#event-log')) {
          add('code-console-invalid', url, 'faltan controles diagnosticos #restore-alerts o #event-log en .doc-controls');
        }
      }
    }

    // 007-RF-13: pagina 404
    if (url === '404') {
      const card = document.querySelector('main .sm-card.sm-card--danger');
      if (!card || !text(card).includes('404') || text(card.querySelector('h1')) !== 'Not found') {
        add('not-found-style-invalid', url, '404 debe presentar .sm-card.sm-card--danger con etiqueta 404 y h1 "Not found"');
      }
    }
  }

  return problems;
}
