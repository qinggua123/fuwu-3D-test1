'use strict';

// Single source of truth for the public site.
// Edit this file (and layout.mjs), then run `npm run build`.
// Do not edit generated files in public/ by hand.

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
  tagline: 'FDM cost estimates',
  footer: 'PrintCost Tools · FDM cost estimates · Inputs stay on your device.',
  // PC-004: set a verified support address (or URL) before launch.
  // Leave empty to keep the "not configured" placeholder.
  contactEmail: '',
};

export const nav = [
  { href: '/profit/', label: 'Profit' },
  { href: '/filament/', label: 'Filament' },
  { href: '/failure/', label: 'Print failures' },
  { href: '/about/', label: 'About' },
  { href: '/privacy/', label: 'Privacy' },
  { href: '/contact/', label: 'Contact' },
];

// Fields are rendered in this order. Values are the "Reset example" defaults.
// Names must exist in public/assets/calculator.js `fields`; the build asserts it.
export const fields = [
  { name: 'grams', label: 'Filament (g)', value: '150' },
  { name: 'spool', label: 'Filament price / kg', value: '22' },
  { name: 'hours', label: 'Print time (hours)', value: '5' },
  { name: 'watts', label: 'Average power (W)', value: '150' },
  { name: 'kwh', label: 'Electricity / kWh', value: '0.25' },
  { name: 'wear', label: 'Machine wear / hour', value: '0.2' },
  { name: 'labor', label: 'Labor per delivered item', value: '3' },
  { name: 'failure', label: 'Failure rate (%)', value: '10' },
  { name: 'fee', label: 'Platform fee (%)', value: '10' },
  { name: 'fixed', label: 'Fixed fee per item', value: '0' },
  { name: 'margin', label: 'Target net margin (%)', value: '30' },
  { name: 'price', label: 'Your selling price (optional)', value: '' },
];

export const pages = [
  {
    path: '/',
    title: '3D Printing Cost Calculator | PrintCost Tools',
    description:
      'Estimate your cost per successful print, then find a selling price that covers your costs, selling fees and target margin.',
    eyebrow: 'FDM pricing / Browser local',
    h1: '3D Printing Cost Calculator',
    intro:
      'Estimate your cost per successful print, then find a selling price that covers your costs, selling fees and target margin.',
    note: 'A single FDM print, priced from the bottom up.',
    calculator: true,
    indexable: true,
  },
  {
    path: '/profit/',
    title: '3D Print Profit Calculator | PrintCost Tools',
    description:
      'Enter your selling price and custom fees to see profit and net margin per printed item.',
    eyebrow: 'FDM pricing / Browser local',
    h1: '3D Print Profit Calculator',
    intro:
      'Enter your selling price and custom fees to see profit and net margin per printed item.',
    note: 'Fee and margin percentages are measured against sales revenue.',
    calculator: true,
    indexable: true,
  },
  {
    path: '/filament/',
    title: 'Filament Cost Calculator | PrintCost Tools',
    description:
      'Convert filament grams and spool price per kilogram into material cost for an FDM print.',
    eyebrow: 'FDM pricing / Browser local',
    h1: 'Filament Cost Calculator',
    intro:
      'Convert filament grams and spool price per kilogram into material cost for an FDM print.',
    note: '150 g at 22 per kg costs 3.30 in your chosen currency.',
    calculator: true,
    indexable: true,
  },
  {
    path: '/failure/',
    title: '3D Print Failure Cost Calculator | PrintCost Tools',
    description:
      'Estimate the cost of failed FDM prints using a retry model and your own failure rate.',
    eyebrow: 'FDM pricing / Browser local',
    h1: '3D Print Failure Cost Calculator',
    intro:
      'Estimate the cost of failed FDM prints using a retry model and your own failure rate.',
    note: 'The model treats failed attempts as consuming the full attempt cost; it may overestimate failures caught early.',
    calculator: true,
    indexable: true,
  },
  {
    path: '/about/',
    title: 'About PrintCost Tools | PrintCost Tools',
    description:
      'A free browser-local cost estimator for FDM hobbyists and small print shops.',
    eyebrow: 'PrintCost Tools',
    h1: 'About PrintCost Tools',
    content:
      '<p class="intro">PrintCost Tools estimates a single job. It is not an official marketplace partner. Resin, multi-material workflows, taxes, packaging and shipping are not modeled. The tool does not determine what customers will pay.</p>',
    indexable: false,
  },
  {
    path: '/privacy/',
    title: 'Privacy | PrintCost Tools',
    description: 'How PrintCost Tools handles data.',
    eyebrow: 'PrintCost Tools',
    h1: 'Privacy',
    content:
      '<p class="intro">Calculator values are processed on your device. No accounts, cookies, tracking scripts or uploads are built in. Your host or reverse proxy may process ordinary access metadata; do not put sensitive information in URLs. Copying a quote writes only to your clipboard when allowed. This policy should be updated before adding analytics.</p>',
    indexable: false,
  },
  {
    path: '/contact/',
    title: 'Contact | PrintCost Tools',
    description: 'How to share feedback about PrintCost Tools.',
    eyebrow: 'PrintCost Tools',
    h1: 'Contact',
    indexable: false,
  },
];

