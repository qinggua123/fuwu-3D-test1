'use strict';
const $=id=>document.getElementById(id);
const form=$('inputs');
const fieldNames=Object.keys(PrintCost.fields);
let last=null,liveTimer=0;
function money(n,c){return n===null?'—':new Intl.NumberFormat('en',{style:'currency',currency:c,currencyDisplay:'code'}).format(n);}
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
  if(last.recommended===null)$('error').textContent='A target price is impossible when the percentage fee plus target margin is 100% or more. Reduce either percentage; you can still evaluate a custom selling price.';
  else if(remaining<5)$('warning').textContent='Your percentage fee and target margin leave less than 5% of revenue to cover costs. The suggested price is mathematically correct but likely unrealistic; check both percentages.';
  announce('Production cost '+money(last.cost,last.currency)+'. '+(last.price===null?'No suggested price.':'Suggested price '+money(last.price,last.currency)+'.'));
 }catch(e){
  last=null;$('quote').disabled=true;$('error').textContent=e.message;
  markInvalid(String(e.message).split(':')[0]);
  for(const el of document.querySelectorAll('[data-result]'))el.textContent='—';
  announce('Check the highlighted input.');
 }
}
form.addEventListener('input',refresh);
form.addEventListener('submit',e=>{e.preventDefault();refresh()});
form.addEventListener('reset',()=>setTimeout(()=>{$('quote-text').hidden=true;refresh();},0));
$('quote').addEventListener('click',async()=>{
 if(!last||last.price===null)return;
 const quote='3D printing quotation\n1 printed item: '+money(last.price,last.currency)+'\nThis estimate excludes packaging, shipping and taxes unless agreed separately.';
 $('quote-text').value=quote;$('quote-text').hidden=false;
 try{await navigator.clipboard.writeText(quote);$('copy-status').textContent='Quote copied.';}
 catch{$('quote-text').focus();$('quote-text').select();$('copy-status').textContent='Select and copy the quote below.';}
});
refresh();
