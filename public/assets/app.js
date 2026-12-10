'use strict';
const $=id=>document.getElementById(id);
const form=$('inputs');
let last=null;
function money(n,c){return n===null?'—':new Intl.NumberFormat('en',{style:'currency',currency:c,currencyDisplay:'code'}).format(n);}
function refresh(){
 $('error').textContent='';$('copy-status').textContent='';$('quote-text').hidden=true;$('quote-text').value='';
 try{
  const data=Object.fromEntries(new FormData(form));last=PrintCost.calculate(data);
  for(const k of ['cost','recommended','material','power','equipment','retry','price','platform','profit']) $(k+'-out').textContent=money(last[k],last.currency);
  $('margin-out').textContent=last.actualMargin===null?'—':last.actualMargin.toFixed(1)+'%';
  $('quote').disabled=last.price===null;
  if(last.recommended===null)$('error').textContent='A target price is impossible when the percentage fee plus target margin is 100% or more. Reduce either percentage; you can still evaluate a custom selling price.';
 }catch(e){
  last=null;$('quote').disabled=true;$('error').textContent=e.message;
  for(const el of document.querySelectorAll('[data-result]'))el.textContent='—';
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
