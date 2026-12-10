'use strict';

// Site structure. Copy lives in src/i18n.mjs; edit both, then run `npm run build`.

export const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

export const site = {
  name: 'PrintCost Tools',
  // PC-004: set a verified support address before launch. Leave empty to keep
  // the "not configured" placeholder. Both language trees use it.
  contactEmail: '',
};

// Order of the navigation links. The language switch is appended by the layout.
export const navKeys = ['profit', 'filament', 'failure', 'about', 'privacy', 'contact'];

// Fields are rendered in this order; values are the "Reset example" defaults.
// Names must exist in public/assets/calculator.js `fields`; the build asserts it.
export const fields = [
  { name: 'grams', value: '150' },
  { name: 'spool', value: '22' },
  { name: 'hours', value: '5' },
  { name: 'watts', value: '150' },
  { name: 'kwh', value: '0.25' },
  { name: 'wear', value: '0.2' },
  { name: 'labor', value: '3' },
  { name: 'failure', value: '10' },
  { name: 'fee', value: '10' },
  { name: 'fixed', value: '0' },
  { name: 'margin', value: '30' },
  { name: 'price', value: '' },
];

// `key` maps to ui[lang].pages[key]; `calculator` pages render the form.
// `indexable` controls sitemap membership (legal pages keep a canonical URL).
export const pages = [
  { key: 'home', calculator: true, indexable: true },
  { key: 'profit', calculator: true, indexable: true },
  { key: 'filament', calculator: true, indexable: true },
  { key: 'failure', calculator: true, indexable: true },
  { key: 'about', calculator: false, indexable: false },
  { key: 'privacy', calculator: false, indexable: false },
  { key: 'contact', calculator: false, indexable: false },
];

export function pagePath(lang, key) {
  return lang.prefix + (key === 'home' ? '/' : `/${key}/`);
}

export function pageFile(lang, key) {
  return 'public' + pagePath(lang, key) + 'index.html';
}
