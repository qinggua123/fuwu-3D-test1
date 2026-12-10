const {test}=require('node:test'),a=require('node:assert/strict'),{calculate}=require('../public/assets/calculator');
const sample={grams:150,spool:22,hours:5,watts:150,kwh:.25,wear:.2,labor:3,failure:10,fee:10,fixed:0,margin:30,price:'',currency:'USD'};
const c=x=>calculate({...sample,...x});
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8,`${x} != ${y}`);
test('material, energy, wear',()=>{const r=c();near(r.material,3.3);near(r.power,.1875);near(r.equipment,1)});
test('retry model and labor once',()=>{const r=c();near(r.retry,4.4875/9);near(r.cost,4.4875/.9+3)});
test('round up and target margin',()=>{const r=c();a.equal(r.recommended,13.32);a.ok(r.actualMargin>=30)});
test('manual price includes fixed fee',()=>{const r=c({price:15,fixed:1});near(r.platform,2.5);near(r.profit,15-r.cost-2.5)});
test('negative profit is valid',()=>a.ok(c({price:2}).profit<0));
test('impossible target still evaluates manual price',()=>{const r=c({margin:90,price:20});a.equal(r.recommended,null);a.equal(r.price,20)});
test('impossible target without manual price',()=>{const r=c({margin:95});a.equal(r.recommended,null);a.equal(r.profit,null)});
test('no failures and no divide by zero at zero price',()=>{const r=c({failure:0,price:0});a.equal(r.retry,0);a.equal(r.actualMargin,null)});
test('JPY rounds to whole yen without converting',()=>{const r=c({currency:'JPY'});a.equal(r.recommended,14);near(r.material,3.3)});
test('invalid negative, infinite, empty, unknown currency and failure 100',()=>{for(const x of [{grams:-1},{hours:'Infinity'},{watts:''},{currency:'BAD'},{failure:100},{price:'<script>'},{fee:101}])a.throws(()=>c(x));});


test('fee plus margin at exactly 100% has no suggested price but still evaluates a manual price',()=>{const r=c({fee:70,margin:30,price:20});a.equal(r.recommended,null);a.equal(r.price,20);a.equal(r.platform,14);near(r.profit,20-r.cost-14)});
test('fixed fee is included in the suggested price',()=>{const r=c({fixed:2});a.equal(r.recommended,16.65);a.ok(r.actualMargin>=30);near(r.platform,16.65*0.1+2)});
test('zero material and time still price labor and fees',()=>{const r=c({grams:0,hours:0,failure:0});near(r.cost,3);a.equal(r.recommended,5)});
test('leading zeros and surrounding spaces are accepted like the browser form',()=>{const r=c({grams:' 0150 '});near(r.material,3.3);a.equal(r.recommended,13.32)});
test('currency input is trimmed and upper-cased before validation (PC-023)',()=>{for(const [input,expected] of [['usd','USD'],[' CNY ','CNY'],['jpy','JPY']]){const r=c({currency:input});a.equal(r.currency,expected)}for(const bad of ['美元','US dollar','',null,undefined,42])a.throws(()=>c({currency:bad}),/supported currency|Choose a supported currency/)});
test('mainstream currencies are accepted with their own minor units',()=>{for(const currency of ['USD','EUR','CNY','GBP','JPY','KRW','INR','CAD','AUD','NZD','CHF','HKD','SGD','TWD','SEK','NOK','DKK','PLN','CZK','HUF','BRL','MXN','ZAR','TRY','AED','SAR','ILS','THB','MYR','IDR','PHP','VND'])a.equal(c({currency}).currency,currency);});
test('numeric inputs behave like their string form (PC-014)',()=>{const tiny=c({grams:1e-7});const small=c({grams:'0.0000001'});near(tiny.cost,small.cost);a.throws(()=>c({grams:Number.POSITIVE_INFINITY}));a.throws(()=>c({grams:Number.NaN}))});
test('suggested price is a whole number of the currency smallest unit',()=>{for(const currency of ['USD','EUR','GBP','JPY','CNY','INR','KRW','VND','SAR','TWD']){const r=c({currency});const digits=new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits;const scale=10**digits;a.ok(Math.abs(r.recommended*scale-Math.round(r.recommended*scale))<1e-6,`${currency} ${r.recommended}`)}});
test('suggested price always meets the target margin (random property test)',()=>{
 let seed=20261210;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
 for(let i=0;i<200;i+=1){
  const margin=Math.round(rand()*89*100)/100,fee=Math.round(rand()*((99.9-margin))*100)/100;
  const input={grams:Math.round(rand()*5000)/10,spool:Math.round(rand()*2000)/100,hours:Math.round(rand()*240)/10,watts:Math.round(rand()*400),kwh:Math.round(rand()*100)/100,wear:Math.round(rand()*200)/100,labor:Math.round(rand()*5000)/100,failure:Math.round(rand()*99*100)/100,fee,fixed:Math.round(rand()*1000)/100,margin,currency:'USD',price:''};
  const r=c(input);
  a.notEqual(r.recommended,null,JSON.stringify(input));
  a.ok(r.actualMargin>=margin-1e-6,`${r.actualMargin} < ${margin} for ${JSON.stringify(input)}`);
  a.ok(r.recommended>=r.cost,JSON.stringify(input));
 }
});
