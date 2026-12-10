'use strict';
const DEFAULT_UI={
 locale:'en',
 fields:{grams:'Filament (g)',spool:'Filament price / kg',hours:'Print time (hours)',watts:'Average power (W)',kwh:'Electricity / kWh',wear:'Machine wear / hour',labor:'Labor per delivered item',failure:'Failure rate (%)',fee:'Platform fee (%)',fixed:'Fixed fee per item',margin:'Target net margin (%)',price:'Your selling price (optional)'},
 errorRange:'{label}: enter a number from {min} to {max}.',
 errorCurrency:'Choose a supported currency.',
 impossible:'A target price is impossible when the percentage fee plus target margin is 100% or more. Reduce either percentage; you can still evaluate a custom selling price.',
 warning:'Your percentage fee and target margin leave less than 5% of revenue to cover costs. The suggested price is mathematically correct but likely unrealistic; check both percentages.',
 liveCost:'Production cost {cost}.',
 liveNoPrice:'No suggested price.',
 livePrice:'Suggested price {price}.',
 liveCheck:'Check the highlighted input.',
 quoteHeader:'3D printing quotation',
 quoteItem:'1 printed item: {price}',
 quoteNote:'This estimate excludes packaging, shipping and taxes unless agreed separately.',
 copied:'Quote copied.',
 selectCopy:'Select and copy the quote below.'
};
const UI=Object.assign({},DEFAULT_UI,typeof globalThis.PRINTCOST_UI==='object'&&globalThis.PRINTCOST_UI?globalThis.PRINTCOST_UI:{});
const fill=(template,vars)=>String(template).replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(vars,k)?String(vars[k]):m);
const $=id=>document.getElementById(id);
const form=$('inputs');
const fieldNames=Object.keys(PrintCost.fields);
let last=null,liveTimer=0;
function money(n,c){return n===null?'—':new Intl.NumberFormat(UI.locale,{style:'currency',currency:c,currencyDisplay:'code'}).format(n);}
function messageFor(error){
 if(error.code==='range')return fill(UI.errorRange,{label:UI.fields[error.key]||error.key,min:error.min,max:error.max});
 if(error.code==='currency')return UI.errorCurrency;
 return error.message;
}
function clearInvalid(){
 for(const name of fieldNames){const el=form.elements&&form.elements[name];if(el&&el.removeAttribute)el.removeAttribute('aria-invalid');}
}
function markInvalid(key){
 clearInvalid();
 if(!key||!fieldNames.includes(key))return;
 const el=form.elements&&form.elements[key];
 if(el&&el.setAttribute)el.setAttribute('aria-invalid','true');
}
function announce(text){clearTimeout(liveTimer);liveTimer=setTimeout(()=>{$('live').textContent=text;},400);}
function refresh(){
 $('error').textContent='';$('warning').textContent='';$('copy-status').textContent='';$('quote-text').hidden=true;$('quote-text').value='';
 try{
  const data=Object.fromEntries(new FormData(form));last=PrintCost.calculate(data);
  markInvalid('');
  for(const k of ['cost','recommended','material','power','equipment','retry','price','platform','profit']) $(k+'-out').textContent=money(last[k],last.currency);
  $('margin-out').textContent=last.actualMargin===null?'—':last.actualMargin.toFixed(1)+'%';
  $('quote').disabled=last.price===null;
  const remaining=100-Number(data.fee)-Number(data.margin);
  if(last.recommended===null)$('error').textContent=UI.impossible;
  else if(remaining<5)$('warning').textContent=UI.warning;
  announce(fill(UI.liveCost,{cost:money(last.cost,last.currency)})+(last.price===null?UI.liveNoPrice:fill(UI.livePrice,{price:money(last.price,last.currency)})));
 }catch(e){
  last=null;$('quote').disabled=true;$('error').textContent=messageFor(e);
  markInvalid(e.key||'');
  for(const el of document.querySelectorAll('[data-result]'))el.textContent='—';
  announce(UI.liveCheck);
 }
}
form.addEventListener('input',refresh);
form.addEventListener('submit',e=>{e.preventDefault();refresh()});
form.addEventListener('reset',()=>setTimeout(()=>{$('quote-text').hidden=true;refresh();},0));
$('quote').addEventListener('click',async()=>{
 if(!last||last.price===null)return;
 const quote=UI.quoteHeader+'\n'+fill(UI.quoteItem,{price:money(last.price,last.currency)})+'\n'+UI.quoteNote;
 $('quote-text').value=quote;$('quote-text').hidden=false;
 try{await navigator.clipboard.writeText(quote);$('copy-status').textContent=UI.copied;}
 catch{$('quote-text').focus();$('quote-text').select();$('copy-status').textContent=UI.selectCopy;}
});
refresh();
