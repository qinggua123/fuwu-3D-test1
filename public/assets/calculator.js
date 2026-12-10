'use strict';
(function(root){
 const fields={grams:[0,1000000],spool:[0,100000],hours:[0,10000],watts:[0,100000],kwh:[0,1000],wear:[0,10000],labor:[0,1000000],failure:[0,99],fee:[0,100],fixed:[0,1000000],margin:[0,100]};
 const currencies=['USD','EUR','CNY','GBP','JPY','KRW','INR','CAD','AUD','NZD','CHF','HKD','SGD','TWD','SEK','NOK','DKK','PLN','CZK','HUF','BRL','MXN','ZAR','TRY','AED','SAR','ILS','THB','MYR','IDR','PHP','VND'];
 function bad(code,key,min,max){
  const e=new Error(code==='currency'?'Choose a supported currency.':key+': enter a number from '+min+' to '+max+'.');
  e.code=code;e.key=key;e.min=min;e.max=max;
  return e;
 }
 function parse(key,value,min,max){
  let n;
  if(typeof value==='number') n=value;
  else{
   const s=String(value).trim();
   if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)||s.length>20) throw bad('range',key,min,max);
   n=Number(s);
  }
  if(!Number.isFinite(n)||n<min||n>max) throw bad('range',key,min,max);
  return n;
 }
 function calculate(raw){
  const p={};for(const [k,[lo,hi]] of Object.entries(fields)) p[k]=parse(k,raw[k],lo,hi);
  const currency=typeof raw.currency==='string'?raw.currency.trim().toUpperCase():'';
  if(!currencies.includes(currency)) throw bad('currency');
  const digits=new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits;
  const scale=10**digits, divisor=(100-p.fee-p.margin)/100;
  const material=p.grams/1000*p.spool, power=p.hours*p.watts/1000*p.kwh, equipment=p.hours*p.wear;
  const attempt=material+power+equipment, retry=attempt*p.failure/(100-p.failure), cost=attempt+retry+p.labor;
  const recommended=divisor>0?Math.ceil(((cost+p.fixed)/divisor)*scale)/scale:null;
  const manual=String(raw.price??'').trim();
  const price=manual===''?recommended:parse('selling price',manual,0,1000000000000);
  const platform=price===null?null:price*p.fee/100+p.fixed;
  const profit=price===null?null:price-cost-platform;
  return {material,power,equipment,retry,cost,recommended,price,platform,profit,actualMargin:price>0?100*profit/price:null,currency,manual:manual!==''};
 }
 const api={fields,currencies,calculate};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PrintCost=Object.freeze(api);
})(globalThis);
