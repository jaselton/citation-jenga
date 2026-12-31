import matrix from '../cases/notice-counts.json'
import records from '../cases/timeline.json'
import {period,countClaim} from './timeline.js'
const $=id=>document.getElementById(id)
function add(p,tag,text){const n=document.createElement(tag);n.textContent=text;p.append(n);return n}
function link(p,t,url){
 const a=add(p,'a',t+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer'
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const notes={
 '42245728/27307751':'Source mismatch. The review attributes a liver cancer prognosis finding about miR-17 to reference 66. Its DOI and PMID both point to a bone cancer study of miR-200b. This reference cannot establish the liver cancer claim, even before considering its retraction.',
 '42245728/29641255':'Two uses. References 98–100 appear together in a statement covering multiple cancers. A second sentence cites 98 alone for a proposed explanation of cell death. That explanation loses its only citation here. The surrounding review covers additional findings.',
 '40442738/34408438':'The review attributes a specific finding about lung cancer to Zhang and cites only reference 26 for it. That attribution loses its cited support. The authors’ separate analysis needs its own assessment.',
 '39744510/33078907':'The sentence lists several cancers with different references. Only the cervical cancer example is assigned to 18. The other examples retain their citations.',
 '40070061/35000531':'The bibliography labels the source retracted. The citation appears in a methods passage. That does not establish that the later measurements relied on the old results.',
 '35954293/32116086':'This reference appears in an appendix alongside many others. A list alone does not show whether a conclusion depends on one entry.'
}
const labels={correction:'Earlier correction',received:'Received after both dates',accepted:'Accepted before both dates',unknown:'Other or missing dates',uncertain:'Review timing'}
const pmid=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
let filtered=[],limit=8
function render(){
 const category=$('category').value,q=$('search').value.trim().toLowerCase()
 filtered=records.map(r=>({...r,period:period(r),note:notes[r.citing+'/'+r.id]})).filter(r=>{
  if(category==='notes'&&!r.note||category==='later'&&!['received','accepted','unknown'].includes(r.period))return false
  if(!['notes','later','all'].includes(category)&&r.period!==category)return false
  return Object.values(r).join(' ').toLowerCase().includes(q)
 })
 $('stats').textContent=filtered.length+' paths · '+new Set(filtered.map(r=>r.citing)).size+' citing papers · '+new Set(filtered.map(r=>r.id)).size+' originals'
 $('export').disabled=!filtered.length;$('more').hidden=filtered.length<=limit;$('cards').replaceChildren()
 for(const r of filtered.slice(0,limit)){
  const card=add($('cards'),'article','')
  add(card,'small',labels[r.period])
  add(card,'h3',r.title)
  add(card,'p','Received '+(r.received||'unknown')+' · Accepted '+(r.accepted||'unknown')+' · Published '+r.published)
  add(card,'strong',r.markers.map(m=>m.join(' · ')).join(' / '))
  add(card,'p',r.original)
  if(r.note)add(card,'aside',r.note)
  const urls=add(card,'div','');urls.className='flex'
  link(urls,'Citing paper','https://pmc.ncbi.nlm.nih.gov/articles/'+r.pmc+'/#'+r.ref)
  link(urls,'Original',pmid(r.id))
  link(urls,'Retraction · '+r.med,pmid(r.actual))
  const info=add(card,'details','')
  add(info,'summary','Check both notice records')
  add(info,'p','Retraction Watch row '+r.rid+' · '+r.notice+' · '+r.listedDOI)
  add(info,'p','Europe PMC retraction · '+r.med+' · '+r.noticeDOI)
  if(r.listed!==r.actual)link(info,'The earlier row identifies a correction',pmid(r.listed))
  else if(r.listedDOI!==r.noticeDOI.toLowerCase())add(info,'p','The notice PMID agrees but the DOI differs. Check the publisher before reusing it.')
  else add(info,'p','Both notice identifiers agree. Publication dates may vary by index.')
 }
}
$('category').onchange=$('search').oninput=()=>{limit=8;render()}
$('twelve').onclick=()=>{$('search').value='';$('category').value='correction';limit=12;render();$('review').scrollIntoView()}
$('more').onclick=()=>{limit+=16;render()}
$('export').onclick=()=>download('notice-paths',{snapshot:matrix.sha256,records:filtered})
$('save').onclick=()=>download('annual-retractions',{source:'Retraction Watch via Crossref, retrieved 2026-12-31',columns:['original year','notice year','records'],...matrix})
$('file').textContent=matrix.records.toLocaleString('en-US')+' records · '+Object.entries(matrix.types).map(([k,v])=>k+' '+v).join(' · ')+' · SHA-256 '+matrix.sha256
for(const [j,key]of ['pub','ret'].entries()){
 const years=[...new Set(matrix.years.map(row=>row[j]))].sort((a,b)=>b-a)
 for(const year of years)add($(key),'option',year)
 $(key).value=2021+j
}
function plot(){
 const host=$('bars');host.replaceChildren()
 const year=+$('pub').value,when=+$('ret').value
 try{
  const rate=$('rate').value
  if(!/^\d+(\.\d{1,2})?$/.test(rate))throw Error('Use a percentage with at most two decimal places.')
  const {required,all,both,cohort}=countClaim(matrix.years,year,when,+$('total').value,+rate)
  for(const [n,label]of [[required,'implied by this percentage'],[all,'recorded in '+when+' across all publication years'],[both,'published in '+year+' and retracted in '+when]]){
   const bar=add(host,'div',n.toLocaleString('en-US')+' '+label)
   add(bar,'span','').style.width=100*n/Math.max(required,all)+'%'
  }
  $('outcome').textContent=(required>both?'The indexed records fall short by '+(required-both).toLocaleString('en-US')+' even across all fields.':'The count fits within the indexed total. Identifying the actual group would be the next step.')+' Across all notice years, the file has '+cohort.toLocaleString('en-US')+' retraction records for papers published in '+year+'.'
 }catch(e){$('outcome').textContent=e.message}
}
for(const id of ['pub','ret','total','rate'])$(id).oninput=plot
render();plot()
