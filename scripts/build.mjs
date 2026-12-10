#!/usr/bin/env node
'use strict';

// Renders public/**/*.html, the per-language assets/i18n-*.js, sitemap.xml and
// robots.txt from src/. `--check` fails when committed output is stale.

import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { fields, pages } from '../src/site.mjs';
import { languages } from '../src/i18n.mjs';
import {
  renderI18n,
  renderNotFound,
  renderPage,
  renderRobots,
  renderSitemap,
} from '../src/layout.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const calculator = require(path.join(root, 'public/assets/calculator.js'));

const ORIGIN_RE = /^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?:\/[A-Za-z0-9._~-]+)*$/;
const check = process.argv.includes('--check');

const fail = (message) => {
  console.error(`build: ${message}`);
  process.exit(1);
};

// Guard against drift between the renderer and the calculator core.
// `price` is intentionally optional and is not part of calculator.fields.
const OPTIONAL_FIELDS = new Set(['price']);
const coreFields = Object.keys(calculator.fields);
const renderedFields = fields.map((f) => f.name);
const unknownFields = renderedFields.filter((name) => !coreFields.includes(name) && !OPTIONAL_FIELDS.has(name));
if (unknownFields.length) fail(`unknown calculator fields: ${unknownFields.join(', ')}`);
const missingFields = coreFields.filter((name) => !renderedFields.includes(name));
if (missingFields.length) fail(`calculator fields missing from the form: ${missingFields.join(', ')}`);
if (!Array.isArray(calculator.currencies) || calculator.currencies.length === 0) {
  fail('calculator.js must export a non-empty currencies array');
}
if (typeof calculator.calculate !== 'function') fail('calculator.js must export calculate()');

const originFile = path.join(root, 'seo-origin.txt');
let origin = '';
try {
  origin = (await readFile(originFile, 'utf8')).trim();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
if (origin && !ORIGIN_RE.test(origin)) {
  fail('seo-origin.txt must be an https site root such as https://example.com or https://example.com/app');
}

// SITE_BASE lets the same build be served from a sub-path (GitHub project Pages).
let base = String(process.env.SITE_BASE || '').trim();
if (base === '/') base = '';
if (base) {
  if (!base.startsWith('/')) base = '/' + base;
  base = base.replace(/\/+$/, '');
  if (!/^\/[A-Za-z0-9._~\-/]+$/.test(base) || base.includes('//')) {
    fail('SITE_BASE must look like /project-name');
  }
  if (base.split('/').some((segment) => segment === '.' || segment === '..')) {
    fail('SITE_BASE must not contain . or .. segments');
  }
}

// Version every client asset with a content hash so a cached HTML page can never
// be paired with a different JS/CSS build (the cause of "unknown currency" reports
// after a deploy). Query strings are ignored by both nginx and Cloudflare Pages.
const i18nOutputs = new Map(
  languages.map((lang) => [`public/assets/i18n-${lang.code}.js`, renderI18n(lang)]),
);
const versionHash = createHash('sha256');
for (const file of ['public/assets/style.css', 'public/assets/calculator.js', 'public/assets/app.js', 'public/assets/favicon.svg']) {
  versionHash.update(await readFile(path.join(root, file)));
}
for (const content of i18nOutputs.values()) versionHash.update(content);
const assetVersion = versionHash.digest('hex').slice(0, 10);

const outputs = new Map();
for (const lang of languages) {
  for (const page of pages) {
    const file = `public${lang.prefix}${page.key === 'home' ? '/' : `/${page.key}/`}index.html`;
    outputs.set(file, renderPage(page, lang, { origin, currencies: calculator.currencies, assetVersion, base }));
  }
}
for (const [file, content] of i18nOutputs) outputs.set(file, content);
outputs.set('public/404.html', renderNotFound(assetVersion, base));
outputs.set('public/sitemap.xml', renderSitemap(origin));
outputs.set('public/robots.txt', renderRobots(origin));

const stale = [];
for (const [file, content] of outputs) {
  const abs = path.join(root, file);
  if (check) {
    let current = '';
    try {
      current = await readFile(abs, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (current !== content) stale.push(file);
    continue;
  }
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, content, 'utf8');
}

if (check) {
  if (stale.length) {
    fail(`stale generated files (run \`npm run build\`):\n  ${stale.join('\n  ')}`);
  }
  console.log(`build: ${outputs.size} generated files are up to date${origin ? ` (origin ${origin})` : ''}${base ? ` (base ${base})` : ''}.`);
} else {
  console.log(
    `build: wrote ${outputs.size} files for ${languages.length} languages${origin ? ` with canonical URLs for ${origin}` : ' in noindex mode'}${base ? ` (base ${base})` : ''}.`,
  );
}
