import {readBatch,saveBatch,choices,categories} from './compare-notes.js'
import {states} from './notebook.js'
const $=id=>document.getElementById(id)
const put=(e,t,s)=>{const n=document.createElement(t);n.textContent=s;e.append(n);return n}
let data,page,request=0,dirty=false
function example(){
 const entries=[
   ['40227746','Page 7','Which trial is reference 67?','The sentence concerns BOSTON. The reference identifies ICARIA.','The reference numbers may have shifted.'],
   ['35960904','Table 1, row 11','Is the Jiang laboratory result needed for this row?','Reference 43 identifies a trial of 307 patients.','Trial enrollment can be checked separately.'],
   ['35679743','References 43 and 90','Do both entries identify the same trial?','Both point to ICARIA.','A repeated reference need not mean the authors counted the study twice.']
 ].map(([id,locator,claim,basis,alternative],i)=>({target:{id},locator,claim,basis,alternative,state:i===1?states[2]:states[0]}))
 const second=structuredClone(entries)
 second[1].state=states[0]
 second[1].basis='Check the table against the original report before deciding.'
 second[2]={...second[2],locator:'Reference 90',claim:'Which outcome is summarized here?',basis:'The statement concerns treatment efficacy.',alternative:''}
 return [entries,second].map(rows=>JSON.stringify({format:'citation-jenga/notes-1',scope:'study',root:{id:'31735560'},entries:rows}))
}
function describe(ids){
 return Object.entries(ids).map(([k,v])=>(k==='id'?'PMID':k.toUpperCase())+' '+v).join(' · ')
}
function showNote(parent,r){
 const n=put(parent,'div','')
 put(n,'small','File '+r.book+' / Entry '+r.row+' · '+r.scope)
 put(n,'h3',describe(r.target))
 put(n,'p','Source · '+describe(r.root))
 put(n,'strong',r.state)
 for(const [k,label] of [['claim','Question or claim'],['locator','Location'],['basis','Evidence'],['alternative','Other explanations']]){
   put(n,'small',label).style.display='block'
   put(n,'p',r[k]||'—')
 }
}
const options=(el,rows)=>{el.replaceChildren();for(const [k,v] of Object.entries(rows))put(el,'option',v).value=k}
function counts(){
 const {pairs,records,unpaired}=data
 $('counts').textContent=records.length+' notes · '+pairs.length+' pairs · '+pairs.filter(p=>p.choice===choices[0]).length+' undecided · '+unpaired.length+' unpaired'
}
function draw(){
 const mode=$('filter').value,single=mode==='single',rows=single?data.unpaired:data.pairs.filter(p=>mode==='all'||p.kind===mode)
 const list=$('list')
 list.replaceChildren()
 counts()
 if(!rows.length)put(list,'p','No matches in this view. Check unpaired notes or select another filter.')
 for(const r of rows.slice(page*6,page*6+6)){
   const card=put(list,'article','')
   if(single){showNote(card,r);continue}
   put(card,'h2',categories[r.kind])
   const pair=put(card,'div','');pair.className='pair'
   showNote(pair,data.records[r.left]);showNote(pair,data.records[r.right])
   const select=put(put(card,'label','Your assessment'),'select','')
   options(select,Object.fromEntries(choices.map(k=>[k,k])))
   select.value=r.choice
   select.onchange=()=>{r.choice=select.value;dirty=true;counts()}
   const reason=put(put(card,'label','Reason or next check'),'textarea','')
   reason.maxLength=1200;reason.value=r.reason
   reason.oninput=()=>{dirty=true;r.reason=reason.value}
 }
 $('prev').disabled=!page;$('next').disabled=(page+1)*6>=rows.length
 $('page').textContent=rows.length?(page+1)+' / '+Math.ceil(rows.length/6):'—'
}
function open(texts,msg){
 const next=readBatch(texts)
 if(dirty){$('msg').textContent='Save the current log or clear the desk before replacing it.';return}
 data=next;page=0
 const opts={all:'All pairs ('+data.pairs.length+')'}
 for(const [k,v] of Object.entries(categories)){
  const n=data.pairs.filter(r=>r.kind===k).length
  if(n)opts[k]=v+' ('+n+')'
 }
 opts.single='Unpaired notes ('+data.unpaired.length+')'
 options($('filter'),opts)
 if(!data.pairs.length)$('filter').value='single'
 $('desk').hidden=false;$('msg').textContent=msg
 $('copies').textContent=data.copies.length?'Identical note sets in files '+data.copies.map(pair=>pair.join(' and ')).join(', ')+'. Check for copies before counting reviewers.':''
 draw()
}
$('files').onchange=async e=>{
 const ticket=++request,files=[...e.target.files]
 e.target.value=''
 if(!files.length)return
 try{
   if(files.length>20||files.reduce((n,f)=>n+f.size,0)>16000000)throw Error('Choose up to 20 files under 16 MB combined.')
   const texts=await Promise.all(files.map(f=>f.text()))
   if(ticket===request)open(texts,'Loaded locally. File numbers follow selection order.')
 }catch(err){if(ticket===request)$('msg').textContent=err instanceof SyntaxError?'Choose valid JSON. No records changed.':err.message}
}
$('filter').onchange=()=>{page=0;draw()}
$('demo').onclick=()=>{request++;open(example(),'Illustrative reviewer notes on three real papers. No reviewer identities are implied.')}
$('clear').onclick=()=>{
 if(dirty&&!confirm('Discard unsaved decisions from this tab?'))return
 request++;dirty=false;data=null;$('desk').hidden=true;$('msg').textContent='Desk cleared.'
 $('list').replaceChildren();$('filter').replaceChildren();$('counts').textContent=''
}
for(const [k,d]of [['prev',-1],['next',1]])$(k).onclick=()=>{page+=d;draw();$('filter').scrollIntoView()}
$('save').onclick=()=>{
 try{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([saveBatch(data)],{type:'application/json'}))
 a.download='private-review-log.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 dirty=false;$('msg').textContent='Download requested. Verify your private copy before clearing the desk.'
 }catch(e){$('msg').textContent=e.message}
}
