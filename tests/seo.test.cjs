const { test } = require('node:test'), a = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const python = spawnSync('python3', ['--version'], { stdio: 'ignore' }).status === 0;
const read = (dir, p) => fs.readFileSync(path.join(dir, p), 'utf8');
const sha = (dir, p) => crypto.createHash('sha256').update(read(dir, p)).digest('hex');
const generated = ['public/index.html', 'public/profit/index.html', 'public/about/index.html', 'public/zh/index.html', 'public/404.html', 'public/sitemap.xml', 'public/robots.txt', 'public/assets/i18n-zh.js'];

function copyRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'printcost-seo-'));
  for (const file of ['prepare-seo.py', 'package.json']) fs.copyFileSync(path.join(root, file), path.join(dir, file));
  for (const folder of ['scripts', 'src', 'public']) fs.cpSync(path.join(root, folder), path.join(dir, folder), { recursive: true });
  return dir;
}

function run(dir, args) {
  const env = { ...process.env, PATH: path.dirname(process.execPath) + path.delimiter + (process.env.PATH || '') };
  return spawnSync('python3', ['prepare-seo.py', ...args], { cwd: dir, encoding: 'utf8', env });
}

test('prepare-seo writes canonical URLs, robots and sitemap and is reproducible', (t) => {
  if (!python) return t.skip('python3 is not installed');
  const dir = copyRepo();
  try {
    // Normalize whatever state the working tree is in, then check the noindex default.
    a.equal(run(dir, ['--revert']).status, 0);
    a.equal(read(dir, 'public/robots.txt'), 'User-agent: *\nDisallow: /\n');
    a.equal([...read(dir, 'public/sitemap.xml').matchAll(/<loc>/g)].length, 0);
    a.match(read(dir, 'public/index.html'), /noindex/);
    a.match(read(dir, 'public/zh/index.html'), /noindex/);
    a.ok(!fs.existsSync(path.join(dir, 'seo-origin.txt')));

    const result = run(dir, ['https://example.com']);
    a.equal(result.status, 0, result.stderr);
    a.equal(read(dir, 'seo-origin.txt'), 'https://example.com\n');
    a.equal(read(dir, 'public/robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n');

    const enPages = ['index.html', 'profit/index.html', 'filament/index.html', 'failure/index.html', 'about/index.html', 'privacy/index.html', 'contact/index.html'];
    const pages = [...enPages, ...enPages.map((p) => 'zh/' + p)];
    for (const page of pages) {
      const html = read(dir, 'public/' + page);
      const pathname = '/' + page.replace(/index\.html$/, '');
      a.ok(html.includes(`<link rel="canonical" href="https://example.com${pathname}">`), page);
      a.ok(html.includes('hreflang="zh-CN"') && html.includes('hreflang="en"'), page);
      a.doesNotMatch(html, /noindex/, page);
    }
    a.match(read(dir, 'public/404.html'), /noindex/);

    const locs = [...read(dir, 'public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    a.deepEqual(locs, ['', 'profit/', 'filament/', 'failure/', 'zh/', 'zh/profit/', 'zh/filament/', 'zh/failure/'].map((p) => 'https://example.com/' + p));

    // A later `npm run build` must not silently drop the canonical URLs.
    const before = generated.map((p) => sha(dir, p));
    const build = spawnSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: dir, encoding: 'utf8' });
    a.equal(build.status, 0, build.stderr);
    a.equal(run(dir, ['https://example.com']).status, 0);
    a.deepEqual(generated.map((p) => sha(dir, p)), before);

    for (const bad of ['http://example.com', 'https://example.com:8443', 'https://user@example.com', 'https://localhost', 'https://Example.com', 'https://example', '']) {
      const badRun = run(dir, [bad]);
      a.notEqual(badRun.status, 0, `accepted ${JSON.stringify(bad)}`);
      a.equal(read(dir, 'seo-origin.txt'), 'https://example.com\n', `origin changed by ${JSON.stringify(bad)}`);
    }

    a.equal(run(dir, ['--revert']).status, 0);
    a.ok(!fs.existsSync(path.join(dir, 'seo-origin.txt')));
    a.equal(read(dir, 'public/robots.txt'), 'User-agent: *\nDisallow: /\n');
    a.equal([...read(dir, 'public/sitemap.xml').matchAll(/<loc>/g)].length, 0);
    a.match(read(dir, 'public/index.html'), /noindex/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('prepare-seo accepts a sub-path site root', (t) => {
  if (!python) return t.skip('python3 is not installed');
  const dir = copyRepo();
  try {
    a.equal(run(dir, ['--revert']).status, 0);
    const result = run(dir, ['https://example.com/app']);
    a.equal(result.status, 0, result.stderr);
    a.equal(read(dir, 'seo-origin.txt'), 'https://example.com/app\n');
    a.ok(read(dir, 'public/index.html').includes('<link rel="canonical" href="https://example.com/app/">'));
    a.ok(read(dir, 'public/zh/index.html').includes('<link rel="canonical" href="https://example.com/app/zh/">'));
    a.equal(read(dir, 'public/robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/app/sitemap.xml\n');
    a.ok(read(dir, 'public/sitemap.xml').includes('<loc>https://example.com/app/profit/</loc>'));
    a.equal(run(dir, ['https://example.com/app/']).status, 0);
    a.equal(read(dir, 'seo-origin.txt'), 'https://example.com/app\n');
    for (const bad of ['https://example.com/a/../b', 'https://example.com/a?b=1', 'https://example.com/a b']) {
      a.notEqual(run(dir, [bad]).status, 0, `accepted ${bad}`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
