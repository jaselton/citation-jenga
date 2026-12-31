import {pool,reports} from './remission.js'
const $=id=>document.getElementById(id)
const pct=x=>(100*x).toFixed(1)+'%'
const base=[2,3].map(j=>pool(reports,j))
let active=new Set(reports),alt=false
function interval(r){
 return '<i style="left:'+100*r.lower+'%;width:'+100*(r.upper-r.lower)+'%"><b style="left:'+100*(r.estimate-r.lower)/(r.upper-r.lower)+'%"></b></i>'
}
function render(){
 const kept=reports.filter(r=>active.has(r))
 const selected=kept.map(r=>alt?[r[0],r[1],r[5],r[3]]:r.slice(0,4))
 const c=Number($('correction').value)
 const results=[2,3].map(j=>pool(selected,j,c))
 $('numbers').innerHTML='<small>'+kept.length+' reports · '+results[0].n+' people · original → selected</small>'+results.map((r,i)=>{
  const delta=100*(r.estimate-base[i].estimate)
  return '<h3 style="margin:14px 0 2px">'+['Complete remission','Complete or partial response'][i]+'</h3><div class="estimate">'+pct(base[i].estimate)+' → <strong>'+pct(r.estimate)+'</strong></div><div class="track" aria-hidden="true">'+interval(base[i])+interval(r)+'</div><p class="detail">95% interval '+pct(r.lower)+' to '+pct(r.upper)+' · '+r.events+'/'+r.n+' observed · '+(delta>0?'+':'')+delta.toFixed(1)+' points</p>'
 }).join('')+'<p id="note">'+(alt?'Table S2 counts for Angeletti and Aleš Rigler where included. ':'Forest plot counts. ')+(c===.5?'':'Alternative correction. ')+(kept.length===16?'All reports included.':'Removed '+reports.filter(r=>!active.has(r)).map(r=>r[0]).join(', ')+'.')+'</p>'
 reports.forEach((r,i)=>{
  const b=$('list').children[i],on=active.has(r)
  b.setAttribute('aria-pressed',on)
  b.disabled=on&&kept.length===2
  const weight=on?results[1].weights[kept.indexOf(r)]:0
  b.style.setProperty('--weight',pct(weight))
  b.title=on?pct(weight)+' of response weight':'Removed'
 })
 $('pull').textContent=active.has(reports[13])?'Pull Leon':'Restore Leon'
 $('pull').disabled=active.size===2&&active.has(reports[13])
 $('swap').textContent=alt?'Restore Figure 2 counts':'Try the two Table S2 counts'
 $('mode').textContent=alt?'Table S2 counts selected. Follow-up stays at 11 for Pedapati.':'Using the published forest plots.'
 $('save').onclick=()=>{
  const data={source:'10.1016/j.ekir.2026.107175',method:'Logit REML, normal 95% limits. Correction to both cells for extreme rows.',correction:c,alternateComplete:alt,columns:['report','observed','complete','any'],selected,complete:results[0],any:results[1],baseline:base,baselineRows:reports.map(r=>r.slice(0,4))}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='response-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
for(const r of reports){
 const b=document.createElement('button')
 b.innerHTML=r[0]+' <span>'+r[3]+'/'+r[1]+'</span>'
 b.onclick=()=>{if(active.has(r))active.delete(r);else active.add(r);render()}
 $('list').append(b)
}
$('pull').onclick=()=>$('list').children[13].click()
$('correction').onchange=render
$('swap').onclick=()=>{alt=!alt;render();$('buttons').scrollIntoView()}
for(const [id,n] of [['single',1],['series',2],['reset',0]])$(id).onclick=()=>{
 active=new Set(reports.filter(r=>r[1]>n))
 if(!n){alt=false;$('correction').selectedIndex=0}
 render()
}
render()
