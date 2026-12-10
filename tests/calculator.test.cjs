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

