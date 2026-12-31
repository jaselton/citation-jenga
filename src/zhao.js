import tables from '../cases/zhao-tables.json'
import {countsFromText,contingency,cox} from './contingency.js'
const $=id=>document.getElementById(id)
function add(p,tag,text){const n=document.createElement(tag);n.textContent=text;p.append(n);return n}
const prob=p=>p<.00001?'<0.00001':p<.001?p.toFixed(6):p.toFixed(4)
const comparisons=tables.comparisons.map(row=>({...row,result:contingency(row.counts)}))
const regressions=tables.regressions.map(row=>({...row,result:cox(row)}))
let current
function show(row){
 const {name,counts,labels,reported,result:r}=row
 current=row
 $('error').textContent=''
 $('topic').textContent=name
 $('legend').replaceChildren()
 const colors=['#ffdf37','#f5e4d2']
 r.columns.forEach((n,i)=>{
  const l=add($('legend'),'span','■ '+(reported?['Low','High']:['First','Second'])[i]+' · '+n+'   ')
  l.style.color=colors[i];l.style.marginRight='18px'
 })
 $('shares').replaceChildren()
 $('shares').hidden=counts.length>4
 if(counts.length<=4)counts.forEach((cells,i)=>{
  const col=add($('shares'),'div','')
  add(col,'i',cells.map((v,k)=>(v/r.columns[k]*100).toFixed(1)+'%').join(' / '))
  const pair=add(col,'div','')
  cells.forEach((v,k)=>{const bar=add(pair,'span','');bar.style.background=colors[k];bar.style.height=150*v/r.columns[k]+'px'})
  add(col,'b',labels[i])
 })
 $('numbers').replaceChildren()
 for(const [title,value] of [['Printed p',reported||'—'],['Pearson p',prob(r.p)],['Exact p',r.exact?prob(r.exact.p):'—']]){
  const block=add($('numbers'),'div','')
  add(block,'small',title);add(block,'b',value)
 }
 $('interpret').textContent='χ² = '+r.chi.toFixed(4)+' · '+r.df+' degrees of freedom. '+(r.exact?'The exact test considers '+r.exact.count.toLocaleString('en-US')+' possible tables.':'Exact check exceeds the local limits.')
 $('warning').textContent=(r.small?r.small+' expected counts below 5. Check the exact result. ':'')+(reported?'Percentages above use the printed counts.':'Custom calculation. The published tables below stay unchanged.')
 for(const [i,b] of [...$('choices').children].entries())b.setAttribute('aria-pressed',String(row===comparisons[i]))
}
function choose(row){
 $('edit').value=row.counts.map(c=>c.join('   ')).join('\n')
 show(row)
}
for(const r of comparisons){
 add($('choices'),'button',r.name).onclick=()=>choose(r)
 const tr=add($('all'),'tr','')
 for(const v of [r.name,r.reported,prob(r.result.p),prob(r.result.exact.p)])add(tr,'td',v)
}
for(const r of regressions){
 const tr=add($('risk'),'tr','')
 for(const v of [r.name,r.beta,r.ratio,r.result.ratio.toFixed(3)])add(tr,'td',v)
}
$('run').onclick=()=>{
 try{
  const counts=countsFromText($('edit').value)
  show({name:'Your counts',labels:counts.map((_,i)=>i+1),counts,result:contingency(counts)})
 }catch(e){$('error').textContent=e.message}
}
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({pmid:'30936716',source:tables.sha256,comparisons,regressions,current},null,2)],{type:'application/json'}))
 a.download='zhao-table-checks.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
choose(comparisons[1])
