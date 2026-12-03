// CLI de la Spec 007: valida la capa visual del sitio de documentacion compilado y docs.css
// Uso: node tools/docs-check/check-docs-visual.js <site-dir> [--css <ruta>] [--tokens <ruta>] [--design <ruta>] [--package <ruta>]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { Window } from 'happy-dom';
import { pageUrlFromFile } from './site-model.js';
import { checkDocsVisual } from './visual-check.js';

const REPOSITORY = resolve(import.meta.dirname, '..', '..');

function parseArguments(argv) {
  const options = {
    css: join(REPOSITORY, 'docs', 'src', 'styles', 'docs.css'),
    tokens: join(REPOSITORY, 'src', 'css', 'tokens.css'),
    design: join(REPOSITORY, 'DESIGN.md'),
    package: join(REPOSITORY, 'package.json'),
  };
  let siteDir = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const flag = arg.startsWith('--') ? arg.slice(2) : null;
    if (flag && flag in options && argv[index + 1]) {
      options[flag] = resolve(argv[index + 1]);
      index += 1;
    } else if (!flag && !siteDir) {
      siteDir = resolve(arg);
    } else {
      return null;
    }
  }
  return siteDir ? { siteDir, ...options } : null;
}

function listHtmlFiles(directory, root = directory) {
  const files = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      if (relative(root, path) !== '_astro') files.push(...listHtmlFiles(path, root));
    } else if (name.endsWith('.html')) {
      files.push(relative(root, path).split(sep).join('/'));
    }
  }
  return files.sort();
}

const options = parseArguments(process.argv.slice(2));
if (!options) {
  console.error('usage: node tools/docs-check/check-docs-visual.js <site-dir> [--css <path>] [--tokens <path>] [--design <path>] [--package <path>]');
  process.exit(2);
}
if (!existsSync(options.siteDir) || !statSync(options.siteDir).isDirectory()) {
  console.error(`page-missing: el directorio del sitio no existe: ${options.siteDir}`);
  process.exit(1);
}

const window = new Window({
  settings: {
    disableJavaScriptEvaluation: true,
    disableJavaScriptFileLoading: true,
    disableCSSFileLoading: true,
    disableIframePageLoading: true,
    handleDisabledFileLoadingAsSuccess: true,
  },
});

const pages = listHtmlFiles(options.siteDir).map((file) => {
  const html = readFileSync(join(options.siteDir, file), 'utf8');
  return {
    url: pageUrlFromFile(file),
    document: new window.DOMParser().parseFromString(html, 'text/html'),
  };
});

const problems = checkDocsVisual(
  { pages, docsCss: readFileSync(options.css, 'utf8') },
  {
    tokensCss: readFileSync(options.tokens, 'utf8'),
    design: readFileSync(options.design, 'utf8'),
    pkg: JSON.parse(readFileSync(options.package, 'utf8')),
  }
);
await window.happyDOM.close();

for (const problem of problems) console.log(`${problem.code}: [${problem.url}] ${problem.detail}`);
if (problems.length === 0) {
  console.log(`ok: visual check passed (${pages.length} paginas en ${relative(process.cwd(), options.siteDir) || dirname(options.siteDir)})`);
}
process.exit(problems.length === 0 ? 0 : 1);
