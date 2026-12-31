import example from '../cases/offsets.json'
import {checkOffsets} from './offsets.js'
const $=id=>document.getElementById(id)
function add(parent,tag,text){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
}
function show(root,report,saved){
 root.replaceChildren()
 add(root,'h3',report.earlier+' of '+report.tested+' labels match only the previous title in the search window')
 add(root,'p',report.aligned+' match only the printed reference · '+report.other+' match another nearby title · '+report.ambiguous+' have no unique match · '+(report.rows.length-report.tested)+' skipped.')
 for(const run of report.runs)add(root,'p','Rows '+run.first+'–'+run.last+' · printed '+run.start+'–'+run.end+' · title matches '+(run.start+run.offset)+'–'+(run.end+run.offset))
 add(root,'p','The checker removes punctuation and spaces and looks for the full row label within three numbered titles on either side. A topic can appear in many studies. Verify the sentence and source before proposing a correction.')
 const rows=add(root,'details','')
 add(rows,'summary','Inspect labels and candidate references')
 let offset=0
 function ref(el,n,doi,title){
  if(/^10\.\d{4,9}\/[^\s<>"]+$/.test(doi)){
    const a=add(el,'a',String(n)+' ↗')
    a.href='https://doi.org/'+doi.split('/').map(encodeURIComponent).join('/')
    a.target='_blank';a.rel='noreferrer'
  }else el.append(String(n))
  if(title)el.append(' · '+title)
 }
 function next(){
  const end=Math.min(report.rows.length,offset+60)
  for(;offset<end;offset++){
    const r=report.rows[offset],el=add(rows,'article','')
    add(el,'small','Row '+r.row+(r.page?' · PDF page '+r.page:''))
    add(el,'h3',r.label||'Blank label')
    if(r.skip){add(el,'p',r.reason);continue}
    ref(add(el,'p','Printed reference '),r.printed,r.doi,r.title)
    if(!r.hits.length)add(el,'p','No nearby title match')
    for(const x of r.hits)ref(add(el,'p','Title match '),x.n,x.doi,x.title)
  }
  if(offset<report.rows.length){
    const btn=add(rows,'button','Show more rows')
    btn.onclick=()=>{btn.remove();next()}
  }
 }
 next()
 if(!saved)add(root,'p','Export includes selected labels, article titles and identifiers from your file.')
 const btn=add(root,'button','Save label check ↓')
 btn.onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({source:saved?'PMID 35089117 Table 1':'Local file',...report,limit:'Title overlap only. Citation numbers preserved as printed.'},null,2)],{type:'application/json'}))
  a.download='reference-labels.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
export function offsetsDemo(){show($('offsetDemo'),example,true)}
export function offsetsLive(table,refs){
 show($('report'),checkOffsets(table,refs,$('topic').selectedIndex),false)
}
