import {combine} from './combine.js'
import counts from '../cases/counts.json'
export function setupCombine(){
 const $=x=>document.getElementById('combine'+x)
 const inputs=Array.from($('Fields').querySelectorAll('input'))
 const fruit=[counts[2],counts[3],counts[6]]
 const examples=[
  ['Weekly exchanges · Table 1','30 30 1.5 3.2 2.2 0.9 1.4 1.4 28'.split(' ')],
  ['Age · Table 1','30 30 37.7 30.2 34.0 16.6 19.4 18.2 53'.split(' ')],
  ['Fruit counts · Vietri',[83,114,...fruit.map(x=>x[2]),...fruit.map(x=>x[3]),'']]
 ]
 const range=pair=>pair.map(x=>Number(x.toFixed(7))).join(' to ')
 function run(){
  $('Save').hidden=true;$('Save').onclick=null;$('Output').replaceChildren()
  function line(s){const p=document.createElement('p');p.textContent=s;$('Output').append(p)}
  try{
   const values=inputs.map(i=>i.value)
   const result=combine(values),f=result.full
   line('Using all '+(f.A+f.B)+' observations, the combined mean can range from '+range(f.mean)+'. '+(!f.meanFits?'The printed total falls outside that range even allowing for rounding.':f.sd?'For means that fit, the combined sample SD can range from '+range(f.sd)+'. '+(f.fits?'Both can agree.':'The printed SD cannot agree.'):'The printed mean can agree.'))
   if(result.observed){
    const {fits,splits,observed}=result
    line('If '+observed+' observations contributed, '+fits.length+' of '+splits+' possible splits fit the printed figures.'+(fits.length?' Group A / Group B pairs include '+fits.slice(0,8).map(i=>i+' / '+(observed-i)).join(', ')+'.':'')+' Confirm the actual counts with the source.')
   }
   $('Save').hidden=false
   $('Save').onclick=()=>{
    const obj={method:'Two disjoint groups, unweighted observations, closed rounding intervals, sample SD. Fits list gives group A counts for the optional observed total.',values:Object.fromEntries(inputs.map(i=>[i.name,i.value])),result}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
    link.download='combined-groups.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
   }
  }catch(e){line(e.message)}
 }
 for(const [title,values] of examples){
  const b=document.createElement('button');b.textContent=title
  b.onclick=()=>{inputs.forEach((el,i)=>el.value=values[i]);run()}
  $('Examples').append(b)
 }
 $('Fields').oninput=run
 $('Examples').firstChild.click()
}
