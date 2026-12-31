import evidence from '../cases/family.json'
import {family} from './family.js'
const $=id=>document.getElementById(id)
function add(root,tag,text){
 const e=document.createElement(tag);e.textContent=text;root.append(e);return e
}
const methods={raw:'Unadjusted',holm:'Holm',bonferroni:'Bonferroni',bh:'Benjamini–Hochberg'}
function num(n){return String(+n.toPrecision(8))}
let current
function reset(){
 current=null
 $('familyOut').replaceChildren()
 $('familySave').hidden=true
}
function draw(){
 const root=$('familyOut')
 root.replaceChildren()
 const m=$('adjust').value
 const {results,missing}=current
 const below=results.filter(x=>x.high[m]<.05).length
 const uncertain=results.filter(x=>x.low[m]<=.05&&x.high[m]>=.05).length
 add(root,'h3',methods[m]+' · '+results.length+' tests · '+missing.length+' unavailable')
 add(root,'p',below+' entirely below 0.05 · '+uncertain+' touch or straddle 0.05 · '+(results.length-below-uncertain)+' above 0.05')
 const first=results[0]
 add(root,'p','First by lower endpoint · '+first.label+' ('+first.printed+')')
 add(root,'div',num(first.low[m])+' – '+num(first.high[m])).className='big'
 add(root,'p','Range allowed by printed precision or bounds. These are not confidence intervals.')
 const details=add(root,'details','')
 add(details,'summary','Review individual results')
 const list=add(details,'div','')
 let pos=0
 function more(){
   const end=Math.min(pos+50,results.length)
   for(;pos<end;pos++){
    const r=results[pos]
    add(list,'p',r.label+' · '+r.printed+' → '+num(r.low[m])+' – '+num(r.high[m]))
   }
   if(end<results.length){
    const btn=add(details,'button','Next 50')
    btn.onclick=()=>{btn.remove();more()}
   }
 }
 more()
 if(missing.length){
  const d=add(root,'details','')
  add(d,'summary','Excluded rows · '+missing.length)
  add(d,'p',missing.slice(0,100).map(r=>r.label+' ('+(r.printed||'blank')+')').join(', ')+(missing.length>100?' …':''))
 }
 $('familySave').hidden=false
}
function run(){
 reset()
 try{
  const mode=$('familyMode').value
  let rows
  if(mode==='own'){
   const raw=$('pList').value
   if(raw.length>300000)throw Error('Use fewer than 300,000 characters.')
   rows=raw.split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{
    const fields=line.split('\t')
    if(fields.length>2)throw Error('Use one value per line, optionally preceded by a label and tab.')
    return {row:i+1,label:fields.length===2?fields[0]:'Row '+(i+1),printed:fields.at(-1)}
   })
  }else rows=evidence.entries.filter(r=>mode==='all'||r.group===mode).map(r=>({...r,label:r.group+' · '+r.label}))
  current={mode,source:mode==='own'?'User input':evidence.file,sha256:mode==='own'?undefined:evidence.sha256,...family(rows),
    assumptions:'Illustrative family. Nearest decimal rounding or stated bounds. Unavailable cells excluded. All methods rerank each endpoint.'}
  draw()
 }catch(e){$('familyOut').textContent=e.message}
}
export function setupFamily(){
 $('familyMode').onchange=()=>{
  const own=$('familyMode').value==='own'
  $('ownFamily').hidden=!own;$('familyLead').hidden=own;reset()
  if(!own)run()
 }
 $('adjust').onchange=()=>{if(current)draw()}
 $('pList').oninput=reset
 $('familyRun').onclick=run
 $('clearP').onclick=()=>{$('pList').value='';reset()}
 $('familySave').onclick=()=>{
  if(!current)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({...current,selected:$('adjust').value},null,2)],{type:'application/json'}))
  a.download='comparison-family.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 run()
}
