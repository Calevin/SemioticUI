// @vitest-environment happy-dom
// Tests unitarios del verificador visual y de docs.css (Spec 007: 007-RF-01 a 007-RF-16, 007-CL-01 a 007-CL-04)
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseTokenSheet } from '../../tools/design-doc/css-model.js';
import { deriveCatalog } from '../../tools/docs-check/site-model.js';
import { checkDocsVisual } from '../../tools/docs-check/visual-check.js';

const repoRoot = resolve(import.meta.dirname, '../..');
const tokensCss = readFileSync(join(repoRoot, 'src', 'css', 'tokens.css'), 'utf8');
const docsCssReal = readFileSync(join(repoRoot, 'docs', 'src', 'styles', 'docs.css'), 'utf8');
const designMd = readFileSync(join(repoRoot, 'DESIGN.md'), 'utf8');
const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'));

const { light } = parseTokenSheet(tokensCss);
const expectedTokens = `${light.size}_ACTIVE`;
const expectedComponents = `${String(deriveCatalog(designMd).length).padStart(2, '0')}_READY`;
const expectedDeps = `${Object.keys(pkg.dependencies ?? {}).length}_DEPS`;

const context = { tokensCss, design: designMd, pkg };

const VALID_CSS = `
  .doc-hazard-bar { background: repeating-linear-gradient(-45deg, var(--sm-color-warning-fg), var(--sm-color-warning-fg) 14px, var(--sm-color-warning) 14px, var(--sm-color-warning) 28px); border-block-end: var(--sm-border-width-heavy) solid var(--sm-border-color); }
  .doc-header { display: flex; flex-wrap: wrap; background-color: var(--sm-bg-panel); color: var(--sm-text-primary); }
  .doc-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .doc-pre { overflow-x: auto; background-color: var(--sm-bg-surface); color: var(--sm-text-primary); }
`;

function makePage(url, bodyInner) {
  const html = `<!doctype html><html><body>
    <a class="doc-skip-link" href="#main-content">Skip to content</a>
    <div class="doc-hazard-bar doc-hazard-bar--top" aria-hidden="true"></div>
    <header class="doc-header"><span data-doc-location>${url}</span></header>
    <div class="doc-shell">
      <div class="sm-sidebar-layout doc-layout">
        <nav class="sm-sidebar" aria-label="Documentation" data-doc-nav>
          <div class="doc-sidebar-identity" data-doc-identity>
            <svg viewBox="0 0 24 24"><rect width="24" height="24"></rect></svg>
            <span>STATUS: OPERATIONAL</span>
          </div>
        </nav>
        <main id="main-content">${bodyInner}</main>
      </div>
    </div>
    <footer class="doc-hazard-bar doc-hazard-bar--bottom" aria-hidden="true"></footer>
  </body></html>`;
  return { url, document: new DOMParser().parseFromString(html, 'text/html') };
}

function validPages() {
  return [
    makePage(
      '/',
      `<section data-doc-hero><h1>Introduction</h1><div data-doc-metrics>
        <article class="sm-card">${expectedTokens}</article>
        <article class="sm-card">${expectedComponents}</article>
        <article class="sm-card">${expectedDeps}</article>
      </div></section>
      <section class="doc-section"><div class="doc-section-header"><span class="doc-section-marker"></span><h2>Channels</h2></div></section>`
    ),
    makePage(
      '/installation/',
      `<div class="doc-section-header"><span class="doc-section-marker"></span><h1>Installation</h1></div>
      <ol class="doc-steps"><li><figure class="doc-code"><figcaption class="doc-code-caption">CLI</figcaption><pre class="doc-pre"><code>npm install semiotic-ui</code></pre></figure></li></ol>`
    ),
    makePage(
      '/components/buttons/',
      `<section class="doc-section"><div class="doc-section-header"><span class="doc-section-marker"></span><h2>Preview</h2></div>
        <div class="doc-specimen" data-doc-specimen><div class="doc-specimen-bar">SPECIMEN</div><div class="doc-preview"><button class="sm-btn">Ok</button></div></div>
        <figure class="doc-code"><figcaption class="doc-code-caption">HTML</figcaption><pre class="doc-pre"><code>&lt;button&gt;</code></pre></figure>
      </section>`
    ),
    makePage(
      '/components/interactive-alerts/',
      `<section class="doc-section"><div class="doc-section-header"><span class="doc-section-marker"></span><h2>Preview</h2></div>
        <div class="doc-specimen" data-doc-specimen><div class="doc-specimen-bar">SPECIMEN</div><div class="doc-preview"><semiotic-alert></semiotic-alert></div></div>
        <div class="doc-controls"><button id="restore-alerts">Restore</button><span id="event-log">IDLE</span></div>
        <figure class="doc-code"><figcaption class="doc-code-caption">HTML</figcaption><pre class="doc-pre"><code>&lt;semiotic-alert&gt;</code></pre></figure>
      </section>`
    ),
    makePage('404', `<article class="sm-card sm-card--danger"><header>ARCHIVE // 404_ERROR</header><h1>Not found</h1></article>`),
  ];
}

const codes = (list) => list.map((item) => item.code);

describe('checkDocsVisual pure fixtures (Spec 007)', () => {
  test('accepts a valid site fixture without problems', () => {
    expect(checkDocsVisual({ pages: validPages(), docsCss: VALID_CSS }, context)).toEqual([]);
  });

  test('reports hazard-bar-missing when top hazard bar is missing or focusable', () => {
    const pages = validPages();
    pages[0].document.querySelector('.doc-hazard-bar--top').setAttribute('tabindex', '0');
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('hazard-bar-missing');
  });

  test('reports shell-missing when .doc-shell is absent', () => {
    const pages = validPages();
    pages[0].document.querySelector('.doc-shell').classList.remove('doc-shell');
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('shell-missing');
  });

  test('reports header-location-missing when [data-doc-location] is empty', () => {
    const pages = validPages();
    pages[0].document.querySelector('[data-doc-location]').textContent = '';
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('header-location-missing');
  });

  test('reports sidebar-identity-missing when identity block lacks SVG or OPERATIONAL', () => {
    const pages = validPages();
    pages[0].document.querySelector('[data-doc-identity]').remove();
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('sidebar-identity-missing');
  });

  test('reports hero-metrics-invalid when metrics count or real values do not match', () => {
    const pages = validPages();
    pages[0].document.querySelector('[data-doc-metrics] .sm-card').textContent = '999_FAKE';
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('hero-metrics-invalid');
  });

  test('reports section-header-missing when editorial header marker is absent', () => {
    const pages = validPages();
    pages[0].document.querySelector('.doc-section-marker').remove();
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('section-header-missing');
  });

  test('reports specimen-frame-missing when .doc-preview is not wrapped in .doc-specimen', () => {
    const pages = validPages();
    pages[2].document.querySelector('.doc-specimen').removeAttribute('data-doc-specimen');
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('specimen-frame-missing');
  });

  test('reports code-console-invalid when code block lacks figure.doc-code caption', () => {
    const pages = validPages();
    pages[1].document.querySelector('.doc-code-caption').remove();
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('code-console-invalid');
  });

  test('reports not-found-style-invalid when 404 lacks .sm-card--danger', () => {
    const pages = validPages();
    pages[4].document.querySelector('.sm-card--danger').classList.remove('sm-card--danger');
    expect(codes(checkDocsVisual({ pages, docsCss: VALID_CSS }, context))).toContain('not-found-style-invalid');
  });

  test('reports docs-css-tier2-invalid for literal hex or Tier 1 --sm-palette-* tokens', () => {
    expect(codes(checkDocsVisual({ pages: validPages(), docsCss: `${VALID_CSS}\n.x { color: #111; }` }, context))).toContain(
      'docs-css-tier2-invalid'
    );
    expect(
      codes(checkDocsVisual({ pages: validPages(), docsCss: `${VALID_CSS}\n.x { color: var(--sm-palette-red-500); }` }, context))
    ).toContain('docs-css-tier2-invalid');
  });

  test('reports docs-css-border-width-invalid for structural borders >= 4px', () => {
    expect(codes(checkDocsVisual({ pages: validPages(), docsCss: `${VALID_CSS}\n.x { border-bottom: 4px solid var(--sm-border-color); }` }, context))).toContain(
      'docs-css-border-width-invalid'
    );
  });

  test('reports docs-contrast-invalid when a text/background pair falls below 4.5:1', () => {
    expect(
      codes(checkDocsVisual({ pages: validPages(), docsCss: `${VALID_CSS}\n.x { color: var(--sm-text-muted); background-color: var(--sm-bg-panel); }` }, context))
    ).toContain('docs-contrast-invalid');
  });

  test('reports responsive-rule-missing when .doc-pre lacks overflow-x: auto', () => {
    const brokenCss = VALID_CSS.replace('overflow-x: auto;', '');
    expect(codes(checkDocsVisual({ pages: validPages(), docsCss: brokenCss }, context))).toContain('responsive-rule-missing');
  });
});

describe('real docs.css compliance (007-RF-14, 007-RF-15, 007-RF-16)', () => {
  test('real docs/src/styles/docs.css passes all Tier 2, border, contrast and responsive checks', () => {
    const issues = checkDocsVisual({ pages: [], docsCss: docsCssReal }, context);
    expect(issues, `real docs.css issues: ${JSON.stringify(issues)}`).toEqual([]);
  });
});
