const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), a = require('node:assert/strict'), { test } = require('node:test');
const dir = path.join(__dirname, '../public');
const read = p => fs.readFileSync(path.join(dir, p), 'utf8');
// Intl currency output uses NBSP for the code separator; normalize before asserting.
const norm = (s) => String(s).replace(/\u00a0/g, ' ');
class E {
 constructor(){this.handlers={};this.textContent='';this.value='';this.hidden=true;this.disabled=false;this.attrs={}}
 addEventListener(name,fn){this.handlers[name]=fn}
 async fire(name){await this.handlers[name]({preventDefault(){}})}
 focus(){this.focused=true}
 select(){this.selected=true}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
}

function mount({ html = read('index.html'), values, clipboard, scripts = ['calculator.js', 'app.js'] } = {}) {
  const nodes = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m => [m[1], new E()]));
  const fields = Object.fromEntries([...html.matchAll(/<input name="([^"]+)" value="([^"]*)"/g)].map(m => m.slice(1)));
  const data = values || { ...fields, currency: 'USD' };
  nodes.inputs.elements = Object.fromEntries(Object.keys(data).map(k => [k, Object.assign(new E(), { name: k })]));
  const results = [...html.matchAll(/data-result id="([^"]+)"/g)].map(m => nodes[m[1]]);
  const clipboardState = { copied: '', refuse: false, ...clipboard };
  const timers = { pending: 0 };
  const context = {
    document: { getElementById: k => nodes[k], querySelectorAll: () => results },
    FormData: class { [Symbol.iterator]() { return Object.entries(data)[Symbol.iterator]() } },
    navigator: { clipboard: { async writeText(t) { if (clipboardState.refuse) throw Error('not allowed'); clipboardState.copied = t } } },
    setTimeout: (fn) => { timers.pending += 1; fn(); return timers.pending },
    clearTimeout: () => {},
  };
  const ctx = vm.createContext(context);
  for (const f of scripts) vm.runInContext(read('assets/' + f), ctx);
  return { nodes, results, data, clipboardState };
}

test('HTML wiring: initial result, customer quote, invalid input, manual price, and clipboard fallback', async () => {
 const { nodes, results, data, clipboardState } = mount();
 a.equal(norm(nodes['recommended-out'].textContent), 'USD 13.32');
 await nodes.quote.fire('click');
 a.match(clipboardState.copied, /13\.32/);
 a.doesNotMatch(clipboardState.copied, /profit|USD\s7\.99/i);
 a.match(norm(nodes.live.textContent), /Production cost USD/);
 data.price = '20'; await nodes.inputs.fire('input');
 a.equal(nodes['quote-text'].hidden, true);
 a.match(norm(nodes.live.textContent), /Suggested price USD 20\.00/);
 clipboardState.refuse = true; await nodes.quote.fire('click');
 a.ok(nodes['quote-text'].selected); a.match(nodes['quote-text'].value, /20\.00/);
 data.grams = '-5'; await nodes.inputs.fire('input');
 a.ok(nodes.quote.disabled); a.ok(results.every(x => x.textContent === '—'));
 a.match(nodes.error.textContent, /Filament \(g\)/);
 a.equal(nodes.inputs.elements.grams.attrs['aria-invalid'], 'true');
 a.equal(nodes.inputs.elements.spool.attrs['aria-invalid'], undefined);
 a.match(nodes.live.textContent, /Check the highlighted input/);
 data.grams = '150'; await nodes.inputs.fire('input');
 a.equal(nodes.inputs.elements.grams.attrs['aria-invalid'], undefined);
 a.equal(nodes.error.textContent, '');
});

test('a near-100% fee plus margin shows a warning but keeps a suggested price', async () => {
 const { nodes, data } = mount();
 data.fee = '69.99'; await nodes.inputs.fire('input');
 a.match(nodes.warning.textContent, /less than 5%/);
 a.notEqual(nodes['recommended-out'].textContent, '—');
 data.fee = '10'; await nodes.inputs.fire('input');
 a.equal(nodes.warning.textContent, '');
});

test('fee plus margin at 100% explains the impossible target', async () => {
 const { nodes, data } = mount();
 data.margin = '90'; await nodes.inputs.fire('input');
 a.match(nodes.error.textContent, /100% or more/);
 a.equal(nodes['recommended-out'].textContent, '—');
 a.ok(nodes.quote.disabled);
 data.price = '20'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['price-out'].textContent), 'USD 20.00');
 a.match(norm(nodes['profit-out'].textContent), /^-?USD/);
});

test('currency selection reformats without converting', async () => {
 const { nodes, data } = mount();
 data.currency = 'JPY'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'JPY 14');
 a.equal(norm(nodes['material-out'].textContent), 'JPY 3');
 data.currency = 'KRW'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'KRW 14');
 data.currency = 'CNY'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'CNY 13.32');
 data.currency = ' usd '; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'USD 13.32');
 a.equal(nodes.error.textContent, '');
});

test('reset returns to the example values and clears the quote', async () => {
 const { nodes } = mount();
 await nodes.quote.fire('click');
 a.equal(nodes['quote-text'].hidden, false);
 await nodes.inputs.fire('reset');
 a.equal(nodes['quote-text'].hidden, true);
 a.equal(norm(nodes['recommended-out'].textContent), 'USD 13.32');
});

test('Chinese pages localize errors, warnings, announcements and quotes', async () => {
 const { nodes, data, clipboardState } = mount({
   html: read('zh/index.html'),
   scripts: ['i18n-zh.js', 'calculator.js', 'app.js'],
 });
 a.equal(norm(nodes['recommended-out'].textContent), 'USD 13.32');
 a.match(norm(nodes.live.textContent), /生产成本 USD 7\.99/);
 data.grams = '-5'; await nodes.inputs.fire('input');
 a.match(nodes.error.textContent, /耗材 \(g\)/);
 a.match(nodes.error.textContent, /请输入 0 到 1000000/);
 a.equal(nodes.inputs.elements.grams.attrs['aria-invalid'], 'true');
 a.match(nodes.live.textContent, /请检查高亮的输入项/);
 data.grams = '150'; data.fee = '69.99'; await nodes.inputs.fire('input');
 a.match(nodes.warning.textContent, /不足 5%/);
 data.fee = '10'; data.margin = '90'; await nodes.inputs.fire('input');
 a.match(nodes.error.textContent, /100%/);
 data.margin = '30'; data.price = '20'; await nodes.inputs.fire('input');
 await nodes.quote.fire('click');
 a.match(clipboardState.copied, /3D 打印报价/);
 a.match(clipboardState.copied, /1 件成品/);
 a.match(norm(clipboardState.copied), /USD 20\.00/);
 a.match(norm(nodes.live.textContent), /建议售价 USD 20\.00/);
 a.equal(nodes['copy-status'].textContent, '已复制报价。');
});

test('Chinese pages switch currency labels without converting', async () => {
 const { nodes, data } = mount({ html: read('zh/profit/index.html'), scripts: ['i18n-zh.js', 'calculator.js', 'app.js'] });
 data.currency = 'CNY'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'CNY 13.32');
 data.currency = 'VND'; await nodes.inputs.fire('input');
 a.equal(norm(nodes['recommended-out'].textContent), 'VND 14');
});

test('endpoints and error page are indexable-controlled and script-free where expected', () => {
 const pages = ['index.html', 'profit/index.html', 'filament/index.html', 'failure/index.html'].map(read);
 a.equal(new Set(pages.map(x => x.match(/<title>([^<]+)/)[1])).size, 4);
 a.equal(new Set(pages.map(x => x.match(/name="description" content="([^"]+)"/)[1])).size, 4);
 a.ok(pages.every(x => !/<form[^>]*action=/.test(x) && !/<script[^>]*src="https?:/.test(x)));
 const notFound = read('404.html');
 a.doesNotMatch(notFound, /<script/);
 a.match(notFound, /noindex/);
 a.match(notFound, /Page not found/);
 a.match(notFound, /页面不存在/);
 a.match(notFound, /<html lang="en">/);
});
