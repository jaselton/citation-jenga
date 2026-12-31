import {setup} from './studio.js'
import {ready} from './fall.js'
import info from '../cases/joseph.json'
import {reweight,contrasts} from './survival-stats.js'
import study from '../cases/survival.json'
const $=id=>document.getElementById(id)
const put=(p,tag,text,cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;p.append(el);return el}
const interval=x=>x.hr.toFixed(3)+' ('+x.lo.toFixed(3)+'–'+x.hi.toFixed(3)+')'
const params=new URLSearchParams(location.search)
let scene,row,rows,time=0,end=10,frame=0,shown=null
for(const r of study.rows){
 put($('choice'),'option',r.name+' · '+r.design).value=r.key
 const card=put($('inputs'),'article','')
 const a=put(card,'a',r.name+' '+r.year+' ↗');a.href='https://doi.org/'+r.doi
 put(card,'p',r.design+' · '+r.n.join(' vs. '))
 put(card,'p','Overall survival · '+r.os.join(', '))
 put(card,'p','Progression-free · '+r.pfs.join(', '))
}
$('choice').value=study.rows.some(r=>r.key===params.get('remove'))?params.get('remove'):'joseph'
for(const source of info.sources){
 const a=put($('decks'),'a',source.label+' ↗')
 a.href=source.url
 $('decks').append(' · ')
}
$('decks').lastChild.remove()
$('assumption').value=['91','95'].includes(params.get('level'))?params.get('level'):'published'
let applied
function rounding(){
 return [[.296,.964],[.304,.956]].map(([lo,hi])=>{
  const trial=reweight(study.rows,{...info.rows,os:{lo,hi}},'95')
  return {lo,hi,upper:contrasts(trial,'perseus')[0].after.hi}
 })
}
function convert(){
 const level=$('assumption').value
 applied=reweight(study.rows,info.rows,level)
 $('setting').textContent=level==='published'?'Published inputs · Check the 91% label ↓':level==='95'?'Hypothetical 95% input · Change ↓':'Recalculated from 91% · Change ↓'
 const j=applied.find(r=>r.key==='joseph')
 $('conversion').replaceChildren()
 for(const key of ['os','pfs']){
  const {hr,lo,hi}=info.rows[key], [y,se]=j[key]
  put($('conversion'),'p',(key==='os'?'Overall':'Progression-free')+' survival · slide '+hr+' ('+lo.toFixed(2)+'–'+hi+') · standard error '+se.toFixed(5)+' · implied 95% interval '+Math.exp(y-1.96*se).toFixed(3)+'–'+Math.exp(y+1.96*se).toFixed(3))
 }
 if(level==='95')for(const r of rounding())put($('conversion'),'p','If the unrounded limits were '+r.lo+'–'+r.hi+', the VRD survival upper bound without PERSEUS would be '+r.upper.toFixed(4)+'.')
}
$('assumption').onchange=reset
$('tryCase').onclick=()=>{$('choice').value='perseus';reset();$('play').scrollIntoView();play()}
$('setting').onclick=()=>$('intervals').open=true
function bar(parent,result,cls){
 const b=put(parent,'i','',cls)
 b.style.left=result.lo*80+'%'
 b.style.width=(result.hi-result.lo)*80+'%'
 b.style.setProperty('--point',((result.hr-result.lo)/(result.hi-result.lo))*100+'%')
}
function report(pulled){
 if(pulled===shown)return
 shown=pulled
 const lost=rows.some(r=>r.lost)
 $('chart').replaceChildren()
 $('badge').textContent=pulled?'OUT · '+row.name.toUpperCase():'IN · '+row.name.toUpperCase()
 $('headline').textContent=!pulled?'All four intervals sit below 1.':lost?'One result is less certain.':'All four intervals stay below 1.'
 $('sentence').textContent=!pulled?(row.key==='joseph'?'Joseph followed patients in routine care. What happens if we keep only the randomized trials?':'Check the three-study VRD group against the full set.'):lost?
 'Without '+row.name+', the VRD survival interval includes 1. The broader survival result and both progression-free results still favor the added treatment.':
 row.key==='cassiopeia'?'The full set now contains the same three studies as the VRD group. That narrower group was unchanged.':'The estimates shift, but every interval still excludes equal hazards.'
 for(const r of rows){
  const v=pulled?r.after:r.before
  const box=put($('chart'),'div','',pulled&&r.lost?'result changed':'result')
  put(box,'b',(r.subset?'VRD':'All backbones')+' · '+(r.endpoint==='os'?'Overall survival':'Progression-free survival')+' · '+Object.keys(v.weights).length+' studies')
  put(box,'span',(pulled&&r.applies?r.before.hr.toFixed(3)+' → ':'')+interval(v)+(pulled&&!r.applies?' · unchanged':v.includesOne?' · includes 1':''))
  const track=put(box,'div','','track')
  if(pulled)bar(track,r.before,'old')
  bar(track,v,'')
 }
 $('address').hidden=true
}
function stop(){
 cancelAnimationFrame(frame);frame=0
 $('pause').textContent=time>0&&time<end?'Resume':'Pause';$('pause').disabled=time<=0||time>=end
}
function seek(t){
 time=Math.max(0,Math.min(t,end))
 scene?.draw(time)
 report(time>=.92)
 $('rail').value=Math.round(1000*time/end)
 $('pull').textContent=time>=end?'Replay pull':'Pull '+row.name
 $('pause').disabled=!time||time>=end
 if(!time||time>=end)$('pause').textContent='Pause'
}
function play(from=0){
 stop()
 if(!scene||matchMedia('(prefers-reduced-motion: reduce)').matches){seek(end);return}
 const start=performance.now()-1000*from
 $('pause').textContent='Pause'
 function tick(now){
  seek((now-start)/1000)
  if(time<end)frame=requestAnimationFrame(tick)
  else stop()
 }
 frame=requestAnimationFrame(tick)
}
function reset(){
 stop();shown=null
 row=study.rows.find(r=>r.key===$('choice').value)
 convert()
 rows=contrasts(applied,row.key)
 end=scene?.build(row.name,rows,37,'sensitivity')||9.98
 seek(0)
}
$('reset').onclick=reset
$('pull').onclick=()=>play()
$('rail').oninput=()=>{stop();seek(+$('rail').value*end/1000)}
$('pause').onclick=()=>frame?stop():play(time)
$('choice').onchange=reset
$('save').onclick=()=>{
 const data={study,level:$('assumption').value,activeRows:applied,slides:info,hypothetical95WithoutPerseus:rounding(),method:'DerSimonian-Laird, normal 95% intervals',selected:row.key,pulled:shown,comparisons:rows}
 download('sensitivity-'+row.key+'.json',data)
}
function download(filename,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
$('share').onclick=()=>{
 const u=new URL('survival.html',location.href)
 u.searchParams.set('remove',row.key)
 if($('assumption').value!=='published')u.searchParams.set('level',$('assumption').value)
 if(shown)u.searchParams.set('after','1')
 $('address').value=u.href;$('address').hidden=false;$('address').select()
}
async function start(){
 try{await ready;scene=setup($('view'),()=>{},from=>play(from))}
 catch{$('view').hidden=true;$('legend').textContent='3D is unavailable. The calculations and study selector still work.'}
 reset()
 if(params.get('after')==='1')seek(end)
 $('pull').disabled=false
 reveal()
}
function reveal(){
 const detail=$(location.hash.slice(1))
 if(detail?.tagName==='DETAILS'){detail.open=true;detail.scrollIntoView()}
}
window.addEventListener('hashchange',reveal)
start()
import {compareEndpoints} from './endpoints.js'
const fields=Array.from($('epFields').querySelectorAll('input,select'))
const values=()=>Object.fromEntries(fields.map(f=>[f.id,f.value]))
const trial=values()
const verdicts={both:'Both rows could fit. The number alone cannot tell them apart.',neither:'Neither row fits. Check the units and group order.',consistent:'The stated outcome fits the gap.',other:'Only the other outcome fits. Check the label.'}
function checkGap(){
 const box=$('verdict')
 box.replaceChildren()
 $('exportGap').disabled=true
 try{
  const inputs=values(),result=compareEndpoints(inputs)
  put(box,'h3',verdicts[result.status])
  for(const key of ['os','pfs']){
   const {gap,lo,hi,fits}=result[key]
   const row=put(box,'div','','epRow')
   put(row,'b',(key==='os'?'Overall':'Progression-free')+' · '+gap+' points')
   put(row,'span',lo+' to '+hi+' · '+(fits?'fits':'outside'))
  }
  const original=fields.every(f=>inputs[f.id]===trial[f.id])
  put(box,'p',(original?'PERSEUS example':'Edited inputs')+' · Reported gap allows '+result.claimedGap.lo+' to '+result.claimedGap.hi+' points.')
  $('exportGap').disabled=false
  $('exportGap').onclick=()=>download('outcomes.json',{inputs,result,method:'A minus B in percentage points, rounding bounds only',source:original?{trial:'PERSEUS',months:48,cutoff:'2023-08-01',table:18,pages:[76,77,114],pdf:$('endpoints').querySelector('a').href.split('#')[0],sha256:'40f3527b29233f1958bfae4e536af9ab0f423939f813530eda7ce653091140dd'}:null})
 }catch(e){put(box,'p',e.message)}
}
$('epFields').oninput=checkGap
$('backToTrial').onclick=()=>{for(const f of fields)f.value=trial[f.id];checkGap()}
checkGap()
