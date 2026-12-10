const { test } = require('node:test'), a = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const has = (cmd) => spawnSync(cmd, ['--version'], { stdio: 'ignore' }).status === 0;

test('nginx is a static GET-only server with the documented headers', () => {
  const nginx = read('nginx.conf');
  const patterns = [
    /listen 18473;/,
    /server_name _;/,
    /server_tokens off;/,
    /absolute_redirect off;/,
    /charset utf-8;/,
    /root \/usr\/share\/nginx\/html;/,
    /autoindex off;/,
    /access_log off;/,
    /error_page 404 \/404\.html;/,
    /limit_req_zone \$binary_remote_addr zone=printcost:10m rate=30r\/s;/,
    /limit_req zone=printcost burst=60 nodelay;/,
    /limit_req_status 429;/,
    /add_header Content-Security-Policy "[^"]*connect-src 'none'[^"]*" always;/,
    /add_header X-Content-Type-Options nosniff always;/,
    /add_header X-Frame-Options DENY always;/,
    /add_header Referrer-Policy no-referrer always;/,
    /add_header Permissions-Policy "camera=\(\), microphone=\(\), geolocation=\(\)" always;/,
    /add_header Cross-Origin-Opener-Policy same-origin always;/,
    /add_header Cache-Control "no-cache" always;/,
    /location = \/healthz \{/,
    /return 200 "ok\\n";/,
    /location = \/_headers \{ return 404; \}/,
    /try_files \$uri \$uri\/ =404;/,
    /limit_except GET \{ deny all; \}/,
  ];
  for (const pattern of patterns) a.match(nginx, pattern);
});

test('the smoke test covers every public route and header contract', () => {
  const script = read('deploy.sh');
  const list = script.match(/for route in ([\s\S]*?); do/);
  a.ok(list, 'smoke route loop not found');
  const routes = list[1].split(/\s+/).filter((x) => x && x !== '\\');
  a.ok(routes.length >= 23, `only ${routes.length} routes`);
  a.ok(routes.includes('/zh/') && routes.includes('/zh/profit/') && routes.includes('/assets/i18n-zh.js'), 'bilingual routes');
  for (const route of routes) {
    const rel = route === '/' ? 'index.html' : route.endsWith('/') ? route.slice(1) + 'index.html' : route.slice(1);
    a.ok(fs.existsSync(path.join(root, 'public', rel)), `${route} -> ${rel}`);
  }
  for (const check of [
    'expect_status /_headers 404',
    'expect_status /no-such-page 404',
    'Page not found',
    'charset=utf-8',
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'Cache-Control',
    'Docker Compose 2.20',
    'docker buildx version',
    'PRINTCOST_BIND must be an IPv4 address',
    'Open TCP $port in your cloud security group',
    'scripts/verify-ci.sh',
    'scripts/publish-root-redirect.sh',
    '[release|root|up|config|status|logs|smoke|down|preview]',
  ]) a.ok(script.includes(check), check);
});

test('deploy.sh is valid bash', (t) => {
  if (!has('bash')) return t.skip('bash is not installed');
  for (const file of ['deploy.sh', 'scripts/verify-ci.sh', 'scripts/publish-root-redirect.sh']) {
    const result = spawnSync('bash', ['-n', path.join(root, file)], { encoding: 'utf8' });
    a.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test('the root redirect stub stays secret-safe and points at the project site', () => {
  const script = read('scripts/publish-root-redirect.sh');
  a.match(script, /http-equiv="refresh" content="0; url=/);
  a.match(script, /rel="canonical"/);
  a.match(script, /noindex/);
  a.match(script, /askpass_dir=\$\(mktemp -d\)/);
  a.match(script, /GIT_ASKPASS/);
  a.match(script, /GIT_TERMINAL_PROMPT=0/);
  a.doesNotMatch(script, /ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/);
});

test('the Pages workflow deploys public/ under the project base path', () => {
  const workflow = read('.github/workflows/pages.yml');
  a.match(workflow, /SITE_BASE:\s*\/fuwu-3D-test1/);
  a.match(workflow, /npm run build:check/);
  a.match(workflow, /npm test/);
  a.match(workflow, /rm -f public\/_headers/);
  a.match(workflow, /actions\/upload-pages-artifact@/);
  a.match(workflow, /actions\/deploy-pages@/);
  a.match(workflow, /pages: write/);
  a.match(workflow, /id-token: write/);
});

test('the CI gate refuses to deploy unverified commits', () => {
  const gate = read('scripts/verify-ci.sh');
  a.match(gate, /check-runs\?per_page=100&filter=latest/);
  a.match(gate, /origin\/main/);
  a.match(gate, /CI_CHECKS/);
  a.match(gate, /test \(18\),test \(20\),test \(22\),compose/);
  a.doesNotMatch(gate, /ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/);
  a.ok((fs.statSync(path.join(root, 'scripts/verify-ci.sh')).mode & 0o111) !== 0, 'script must be executable');
});

test('compose keeps the container private, read-only and locked down', () => {
  const compose = read('compose.yaml');
  a.match(compose, /ports:\s*\n\s*- "\$\{PRINTCOST_BIND:-127\.0\.0\.1\}:\$\{PRINTCOST_PORT:-18473\}:18473"/);
  a.match(compose, /http:\/\/127\.0\.0\.1:18473\/healthz/);
  a.match(compose, /restart: unless-stopped/);
  a.match(compose, /read_only: true/);
  a.match(compose, /tmpfs:/);
  a.match(compose, /cap_drop: \[ALL\]/);
  a.match(compose, /no-new-privileges:true/);
  a.match(compose, /mem_limit: 128m/);
  a.match(compose, /pids_limit: 64/);
  a.match(compose, /healthcheck:/);
  a.doesNotMatch(compose, /privileged: true/);
  a.doesNotMatch(compose, /network_mode: host/);
  a.doesNotMatch(compose, /"\s*0\.0\.0\.0:/);
});

test('the base image is pinned to a digest in both Dockerfile and compose', () => {
  for (const file of ['Dockerfile', 'compose.yaml']) {
    const text = read(file);
    a.match(text, /nginxinc\/nginx-unprivileged:[^@\s"]+@sha256:[0-9a-f]{64}/, file);
    a.doesNotMatch(text, /stable-alpine(?!3\.\d+@sha256:)/, file);
  }
});

test('the Docker build context only ships the site and nginx config', () => {
  const ignore = read('.dockerignore');
  a.match(ignore, /^\*\*$/m);
  for (const allowed of ['!public/', '!public/**', '!nginx.conf', '!Dockerfile']) a.ok(ignore.includes(allowed), allowed);
  const dockerfile = read('Dockerfile');
  a.match(dockerfile, /COPY --chmod=644 nginx\.conf \/etc\/nginx\/conf\.d\/default\.conf/);
  a.match(dockerfile, /COPY public\/ \/usr\/share\/nginx\/html\//);
  a.match(dockerfile, /EXPOSE 18473/);
});

test('package.json exposes the documented scripts without dependencies', () => {
  const pkg = JSON.parse(read('package.json'));
  a.equal(pkg.private, true);
  a.equal(pkg.type, 'commonjs');
  a.equal(pkg.dependencies, undefined);
  a.equal(pkg.devDependencies, undefined);
  for (const script of ['build', 'build:check', 'test', 'preview', 'smoke']) a.ok(pkg.scripts[script], script);
});
