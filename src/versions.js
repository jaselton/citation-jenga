import {doi,compare} from './compare.js'
import {fetchWork} from './crossref.js'
import pair from '../cases/version-pair.json'
const $=id=>document.getElementById(id)
function item(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
function link(parent,id,name=id){
 const el=item(parent,'a',name+' ↗')
 el.href='https://doi.org/'+id.split('/').map(encodeURIComponent).join('/')
 el.rel='noreferrer';el.target='_blank'
}
let report,controller
function clear(){
 controller?.abort();controller=null;report=null
 $('status').textContent='';$('result').hidden=true
}
function render(){
 const {first,second,onlyA,shared,onlyB}=report
 const query=$('filter').value.trim().toLowerCase()
 $('groups').replaceChildren()
 for(const [label,rows] of [['A only',onlyA],['Shared',shared],['B only',onlyB]]){
   const found=rows.filter(x=>x.includes(query))
   const box=item($('groups'),'details','')
   item(box,'summary',label+' · '+found.length+(query?' of '+rows.length:''))
   box.open=!!query||label==='A only'
   let i=0
   function more(){
    const upto=Math.min(found.length,i+50)
    for(;i<upto;i++){
     const id=found[i],p=item(box,'p','')
     if(id==='10.3389/fimmu.2018.02722')p.append('Morandi · ')
     link(p,id)
     item(p,'span',[first.positions[id]&&'A · '+first.positions[id].join(', '),second.positions[id]&&'B · '+second.positions[id].join(', ')].filter(Boolean).join('  /  '))
    }
    if(i<found.length){
      const btn=item(box,'button','Show more')
      btn.onclick=()=>{btn.remove();more()}
    }
   }
   more()
 }
}
function show(a,b,date,demo=false){
 report=compare(a,b,date)
 $('stamp').textContent='Crossref · '+date+(demo?' · Saved example':' · Live lookup')
 $('relationship').textContent=report.relationship
 $('papers').replaceChildren()
 for(const [name,r] of [['A',report.first],['B',report.second]]){
  const box=item($('papers'),'article','')
  item(box,'small',name+' · '+(r.type||'Record'))
  item(box,'h3',r.title)
  link(box,r.id)
  item(box,'p',r.entries+' entries · '+r.unique+' distinct DOIs · '+(r.entries-r.unique-r.unmatched.length)+' repeats')
  if(r.declared!==null&&r.declared!==r.entries)item(box,'b','Count mismatch. Crossref reports '+r.declared+' entries.')
  if(r.unmatched.length){
   const d=item(box,'details','')
   item(d,'summary',r.unmatched.length+' without a usable DOI')
   for(const row of r.unmatched)item(d,'p','Entry '+row.position+' · '+(row.hint||'Check the source'))
  }
 }
 $('example').hidden=!demo
 const sizes=[report.onlyA.length,report.shared.length,report.onlyB.length]
 $('counts').textContent=sizes[0]+' only in A · '+sizes[1]+' shared · '+sizes[2]+' only in B'
 $('strip').replaceChildren()
 for(const n of sizes)item($('strip'),'i','').style.flex=n+' 1 0'
 $('filter').value=''
 render()
 $('status').textContent='Comparison ready.'
 $('result').hidden=false
}
for(const id of ['a','b'])$(id).oninput=clear
$('filter').oninput=render
$('demo').onclick=()=>{
 clear()
 $('a').value=pair[0].DOI;$('b').value=pair[1].DOI
 show(...pair,'2026-12-31',true)
}
$('go').onclick=async()=>{
 clear()
 const ids=['a','b'].map(id=>doi($(id).value))
 if(!ids.every(Boolean)||ids[0]===ids[1]){
  $('status').textContent='Enter two different valid DOIs.';return
 }
 const current=controller=new AbortController()
 $('status').textContent='Checking both deposits…'
 const timer=setTimeout(()=>current.abort(),25000)
 try{
   const results=await Promise.all(ids.map(id=>fetchWork(id,current.signal)))
   if(controller===current)show(...results,new Date().toISOString().slice(0,10))
 }catch(e){
   if(controller===current){
    $('status').textContent=current.signal.aborted?'Lookup timed out.':'Comparison unavailable. '+e.message
    current.abort()
   }
 }finally{clearTimeout(timer)}
}
$('save').onclick=()=>{
 if(!report)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 a.download='reference-comparison.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const params=new URLSearchParams(location.search)
if(params.has('a')||params.has('b')){
 for(const id of ['a','b'])$(id).value=doi(params.get(id))
 $('status').textContent='Check the DOIs and choose Compare online to fetch these records.'
}else $('demo').click()
