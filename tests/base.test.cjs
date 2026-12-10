const { test } = require('node:test'), a = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const read = (dir, p) => fs.readFileSync(path.join(dir, p), 'utf8');

function copyRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'printcost-base-'));
  for (const file of ['package.json']) {
    if (fs.existsSync(path.join(root, file))) fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  if (fs.existsSync(path.join(root, 'seo-origin.txt'))) {
    fs.copyFileSync(path.join(root, 'seo-origin.txt'), path.join(dir, 'seo-origin.txt'));
  }
  for (const folder of ['scripts', 'src', 'public']) {
    fs.cpSync(path.join(root, folder), path.join(dir, folder), { recursive: true });
  }
  return dir;
}

const build = (dir, base) => spawnSync(process.execPath, ['scripts/build.mjs'], {
  cwd: dir,
  encoding: 'utf8',
  env: { ...process.env, SITE_BASE: base },
});

test('SITE_BASE prefixes links and assets, canonical keeps the site root', (t) => {
  const dir = copyRepo();
  try {
    const result = build(dir, '/fuwu-3D-test1');
    a.equal(result.status, 0, result.stderr);
    const home = read(dir, 'public/index.html');
    a.ok(home.includes('href="/fuwu-3D-test1/assets/style.css?v='), 'stylesheet');
    a.ok(home.includes('href="/fuwu-3D-test1/profit/"'), 'nav');
    a.ok(home.includes('href="/fuwu-3D-test1/zh/"'), 'language switch');
    a.ok(home.includes('src="/fuwu-3D-test1/assets/calculator.js?v='), 'script');
    a.doesNotMatch(home, /(?:href|src)="\/(?:assets|profit|filament|failure|zh)\//, 'root-absolute link');
    const notFound = read(dir, 'public/404.html');
    a.ok(notFound.includes('href="/fuwu-3D-test1/assets/style.css?v='), '404 stylesheet');
    a.ok(notFound.includes('href="/fuwu-3D-test1/"'), '404 home link');
    const zh = read(dir, 'public/zh/index.html');
    a.ok(zh.includes('href="/fuwu-3D-test1/zh/filament/"'), 'zh nav');

    if (fs.existsSync(path.join(dir, 'seo-origin.txt'))) {
      const origin = read(dir, 'seo-origin.txt').trim();
      a.ok(home.includes(`<link rel="canonical" href="${origin}/">`), 'canonical');
      a.ok(zh.includes(`<link rel="canonical" href="${origin}/zh/">`), 'zh canonical');
      a.ok(home.includes(`hreflang="zh-CN" href="${origin}/zh/"`), 'hreflang');
      a.equal(read(dir, 'public/robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
      const locs = [...read(dir, 'public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      a.equal(locs.length, 8);
      a.ok(locs.every((loc) => loc.startsWith(origin + '/')), 'sitemap prefix');
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('SITE_BASE rejects unsafe values', (t) => {
  const dir = copyRepo();
  try {
    for (const bad of ['/a/../b', '/a//b', '/a b', '/a?b=1', '/a:b']) {
      const result = build(dir, bad);
      a.notEqual(result.status, 0, `accepted ${bad}`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
