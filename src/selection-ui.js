import {selection} from './selection.js'
const $=id=>document.getElementById(id)
const fmt=x=>x===null?'—':Number(x.toPrecision(13)).toString()
export function setupSelection(table){
 const result=$('samples'),group=$('binary'),outcome=$('measure')
 result.replaceChildren()
 for(const select of [group,outcome]){
   select.replaceChildren(new Option('Choose column',''))
   for(const [i,h] of table.headers.entries())select.add(new Option(h,i))
   select.onchange=()=>result.replaceChildren()
 }
 $('check-sample').onclick=()=>{
   result.replaceChildren()
   try{
     const {eligible,full,missing}=selection(table,parseInt(group.value),parseInt(outcome.value))
     const put=(parent,tag,text)=>{
       const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
     }
     put(result,'p',table.rows.length+' rows · '+(table.rows.length-eligible.n)+' missing a selected value · '+(eligible.n-full.n)+' more excluded for blanks elsewhere.')
     const grid=put(result,'div','');grid.className='grid'
     for(const [name,s] of [['Selected columns',eligible],['All columns',full]]){
       const card=put(grid,'div','')
       put(card,'strong',name+' · n = '+s.n)
       for(const g of s.groups)put(card,'p',g.label+' · '+g.n+' rows · mean '+fmt(g.mean))
       put(card,'p',s.t===null?'Insufficient data or variance.':'t = '+fmt(s.t)+' · F = '+fmt(s.F))
     }
     if(missing.some(Boolean)){
       const details=put(result,'details','')
       put(details,'summary','Which columns have blanks?')
       missing.forEach((n,i)=>{if(n)put(details,'p',table.headers[i]+' · '+n)})
     }
   }catch(e){result.textContent=e.message}
 }
}
