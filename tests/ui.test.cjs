const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{test}=require('node:test');
const dir=path.join(__dirname,'../public');
const read=p=>fs.readFileSync(path.join(dir,p),'utf8');
class E {
 constructor(){this.handlers={};this.textContent='';this.value='';this.hidden=true;this.disabled=false}
 addEventListener(name,fn){this.handlers[name]=fn}
 async fire(name){await this.handlers[name]({preventDefault(){}})}
 focus(){this.focused=true}
 select(){this.selected=true}
}
test('HTML wiring: initial result, customer quote, invalid input, manual price, and clipboard fallback',async()=>{
 const html=read('index.html'),nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new E]));
 const values=Object.fromEntries([...html.matchAll(/<input name="([^"]+)" value="([^"]*)"/g)].map(m=>m.slice(1)));
 values.currency='USD';
 const results=[...html.matchAll(/data-result id="([^"]+)"/g)].map(m=>nodes[m[1]]);
 let copied='';let refuse=false;
 const ctx=vm.createContext({document:{getElementById:k=>nodes[k],querySelectorAll:()=>results},
 FormData:class{[Symbol.iterator](){return Object.entries(values)[Symbol.iterator]()}},
 navigator:{clipboard:{async writeText(t){if(refuse)throw Error('not allowed');copied=t;}}},setTimeout});
 for(const f of ['calculator.js','app.js']) vm.runInContext(read('assets/'+f),ctx);
 a.equal(nodes['recommended-out'].textContent,'USD\u00a013.32');
 await nodes.quote.fire('click');a.match(copied,/13\.32/);a.doesNotMatch(copied,/profit|USD\s7\.99/i);
 values.price='20';await nodes.inputs.fire('input');a.equal(nodes['quote-text'].hidden,true);
 refuse=true;await nodes.quote.fire('click');a.ok(nodes['quote-text'].selected);a.match(nodes['quote-text'].value,/20\.00/);
 values.grams='-5';await nodes.inputs.fire('input');a.ok(nodes.quote.disabled);a.ok(results.every(x=>x.textContent==='—'));
});
test('independent calculator routes have unique titles and descriptions',()=>{
 const pages=['index.html','profit/index.html','filament/index.html','failure/index.html'].map(read);
 a.equal(new Set(pages.map(x=>x.match(/<title>([^<]+)/)[1])).size,4);
 a.equal(new Set(pages.map(x=>x.match(/name="description" content="([^"]+)"/)[1])).size,4);
 a.ok(pages.every(x=>!/<form[^>]*action=/.test(x)&&!/<script[^>]*src="https?:/.test(x)));
});

