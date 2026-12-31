import data from '../cases/orchid.json'
const $=id=>document.getElementById(id)
function put(parent,tag,text){
 const e=document.createElement(tag)
 e.textContent=text;parent.append(e);return e
}
const pairs=new Map(data.pairs.map(p=>[p.row,p]))
const nodes=new Map()
const sorted=data.subsets.slice().sort((a,b)=>a.p-b.p)
const bin=p=>Math.min(34,Math.floor(p*500+1e-10))
const counts=Array(35).fill(0)
for(const r of sorted)counts[bin(r.p)]++
const bars=counts.map((n,i)=>{
 const e=put($('hist'),'i','')
 e.style.height=(n/Math.max(...counts)*100)+'%'
 if(i>=25)e.className='above'
 e.title=(i*.002).toFixed(3)+' to '+((i+1)*.002).toFixed(3)+' · '+n+' subsets'
 return e
})
let selected=10,mode='full'
for(const [first,last,site]of [[2,14,'Vietri'],[15,28,'Vietri'],[29,44,'Camastra'],[45,59,'Camastra']]){
 const box=put($('tower'),'section','')
 for(let i=last;i>=first;i--){
  const match=pairs.has(i),node=put(box,match?'button':'i',i)
  nodes.set(i,node)
  if(match){
   node.onclick=()=>inspect(i)
   node.setAttribute('aria-label','Compare worksheet row '+i)
  }
 }
 put(box,'strong',site+' · '+data.plants[first-2][1].toLowerCase())
}
function inspect(i){
 selected=i
 const pair=pairs.get(i)
 for(const [row,e] of nodes){
  if(pairs.has(row))e.setAttribute('aria-pressed',row===i)
  else e.classList.toggle('from',pair.source===row)
 }
 $('detail').textContent='Row '+i+' ('+data.plants[i-2][0]+') from row '+pair.source+' ('+data.plants[pair.source-2][0]+'). Largest absolute difference '+pair.maxError.toExponential(2)+' percentage points. Values displayed to eight decimals.'
 const table=$('columns')
 table.replaceChildren()
 const line=values=>{const row=put(table,'div','');for(const v of values)put(row,'span',v)}
 line(['Compound','Workbook','Predicted'])
 data.columns.forEach((name,k)=>line([(k+1)+' · '+name,data.observed[i-2][k].toFixed(8),pair.predicted[k].toFixed(8)]))
 table.scrollTop=0
}
function show(){
 const subset=mode==='sixteen'
 const r=subset?sorted[+$('rank').value-1]:data[mode][$('model').selectedIndex]
 $('range').hidden=!subset
 for(const k of ['full','sixteen','reduced'])$(k).setAttribute('aria-pressed',mode===k)
 const compounds=chemicals(r)
 const removed=Array.from(pairs.keys()).filter(i=>mode!=='full'&&!r.kept?.includes(i))
 for(const [i,e]of nodes)e.classList.toggle('out',removed.includes(i))
 $('stats').replaceChildren()
 for(const [label,value]of [['Rows',r.n],['R²',(100*r.r2).toFixed(2)+'%'],['p-value',r.p.toFixed(5)]]){
  const box=put($('stats'),'div','')
  put(box,'small',label);put(box,'b',value)
 }
 $('line').textContent=r.white+' white and '+(r.n-r.white)+' pink. Pseudo-F '+r.f.toFixed(3)+'. '+(r.p<.05?'The color association clears the 0.05 threshold.':'This run misses the 0.05 threshold. That alone cannot rule out an association.')
 if(subset){
  bars.forEach((e,i)=>e.classList.toggle('chosen',i===bin(r.p)))
  $('rangeText').textContent='Set '+$('rank').value+' of 1,200 · Matching rows retained '+r.kept.join(', ')+'.'
 }
 $('save').onclick=()=>{
  const record={compounds,doi:'10.1002/ece3.74546',sheet:'Basilicata',sha256:data.sha256,removed,model:$('model').selectedOptions[0].textContent,run:r,permutationSeed:42,method:'PCG64, Bray–Curtis PERMANOVA, plus-one permutation p. Exploratory sensitivity only.',matches:data.pairs.map(({row,source,maxError})=>({row,source,maxError})),inspected:{...pairs.get(selected),observed:data.observed[selected-2],columns:data.columns}}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
  a.download='orchid-'+r.n+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
for(const m of ['full','sixteen','reduced'])$(m).onclick=()=>{
 mode=m
 if(mode==='sixteen'){$('model').selectedIndex=0;$('testMethod').selectedIndex=0}
 show()
}
$('rank').oninput=show
$('model').onchange=()=>{if(mode==='sixteen')mode='full';show()}
import outcomes from '../cases/orchid-outcomes.json'
const focus=outcomes.tests.filter(r=>r.full.q<.05)
const subsets=new Map(outcomes.subsets.map(s=>[s.kept.join(),s]))
const blocks=focus.map(r=>{
 const block=put($('five'),'div','')
 const title=put(block,'b',r.column+' · '+r.name)
 const number=put(block,'span','')
 return {block,number}
})
function chemicals(r){
 const sub=mode==='sixteen'
 const exact=$('testMethod').selectedIndex===1
 const key=exact?'exactQ':'q'
 const selection=sub?subsets.get(r.kept.join()):null
 const q=selection?selection.focus:focus.map(v=>v[mode][key])
 const count=q.filter(x=>x<.05).length
 $('claimTitle').textContent=count+' of 5 clear the cutoff · '+r.n+' rows'
 for(const [i,value] of q.entries()){
  const {block,number}=blocks[i]
  block.classList.toggle('lost',value>=.05)
  number.textContent=focus[i].full[key].toFixed(4)+(mode==='full'?'':' → '+value.toFixed(4))+(value>=.05?' · above':' · below')
 }
 $('explain').textContent=sub?'Selected set '+$('rank').value+' · '+selection.below.length+' of 105 clear the cutoff in total. Move the slider above to see another set.':
  exact?'Exact test · Three of five meet the cutoff with 38 profiles.':'Published method · All five miss the cutoff with 38 profiles.'
 return {method:exact?'Exact conditional':'Normal with tie and continuity corrections',correction:'BH across 105',tests:outcomes.tests,selectedSubset:selection,focalColumns:focus.map(v=>v.column),fruit:outcomes.fruit,garden:outcomes.garden,randomOmissions:control}
}
$('use58').onclick=()=>$('full').click()
$('use38').onclick=()=>$('reduced').click()
$('testMethod').onchange=()=>{if(mode==='sixteen')mode='reduced';show()}
for(const [title,r]of [['Total garden emissions',outcomes.garden],...outcomes.fruit.map(t=>[t.site+' · '+t.measure,t])]){
 const box=put($('separate'),'div','')
 put(box,'b',title)
 put(box,'span',r.white.n+' white · '+r.pink.n+' pink · '+(r.method==='Welch'?'t':'U')+' = '+r.stat.toFixed(2)+' · p = '+r.p.toPrecision(3))
}

import control from '../cases/orchid-reference.json'
for(const [i,n]of control.retained.entries()){
 const line=put($('frequencies'),'div','')
 put(line,'b',i)
 put(line,'i','').style.width=(n/Math.max(...control.retained)*100)+'%'
 put(line,'span',(100*n/control.draws).toFixed(2)+'%')
}
$('balanced').textContent=control.retained[0].toLocaleString('en-US')+' runs lost all five. The median R² for the overall test was '+(control.typicalR2[1]*100).toFixed(2)+'%. In '+control.atLeast.toLocaleString('en-US')+' runs it was at least as large as the 7.92% found after removing all matched rows.'
inspect(10);show()
$('csv').onclick=()=>{
 const lines=[data.columns.map((_,i)=>'Measurement '+(i+1)),...data.observed]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='Sasso-2026-Basilicata-CC-BY-4.0.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
