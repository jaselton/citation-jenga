import records from '../cases/paths.json'
import notes from '../cases/path-notes.json'
const names={'34374630':'Yuan · 2c','30518758':'Aytes · 5d','30683847':'Chen · 2e','30134915':'Yang · 3h'}
const reading={
 '38019243':'The unlinked Yang (2018) citation is identifiable by surname and year in the discussion and bibliography. Check the survival variable against Figure 1e above.',
 '30683847':'Chen also cites Yang. Reference 22 appears twice, for background and a proposed mechanism. The PDF prints article 196. Yang is article 126. The PMC reference gives Yang’s PMID, but both PMC and the publisher’s Crossref deposit supply a DOI for a different study. Neither occurrence attributes an image to Yang.',
 '35475399':'Reference 18 appears in the methods for a colony assay. A methods citation alone gives no reason to discard the later measurements.',
 '35954293':'Reference 154 sits in a long list in the appendix. The list groups many studies and does not isolate a result.',
 ...notes.overlap
}
const $=id=>document.getElementById(id)
const el=(parent,tag,text)=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node}
function link(parent,text,href){
 const a=el(parent,'a',text);a.href=href
 if(!href.startsWith('#')){a.target='_blank';a.rel='noreferrer'}
 return a
}
const pmid=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const state={conflict:'DOI and PMID disagree',listed:'No linked citation marker',unavailable:'Full text XML unavailable',range:'Range only',linked:'Linked'}
for(const [id,name] of Object.entries(names))el($('source'),'option',name).value=id
let limit=12,selection=[]
function draw(){
 const scope=$('scope').value,q=$('query').value.trim().toLowerCase(),source=$('source').value
 selection=[]
 for(const row of records){
  const edges=row.edges.filter(e=>(!source||source===e.source)&&(!Object.hasOwn(state,scope)||e.status===scope))
  if(!edges.length||scope==='review'&&!reading[row.id]||scope==='multi'&&row.edges.length<2||scope==='notice'&&!row.notice)continue
  if(![row.id,row.year,row.pmc,row.title,reading[row.id],row.notice,notes.notices[row.notice]].join(' ').toLowerCase().includes(q))continue
  selection.push({...row,edges,reading:reading[row.id],reason:row.notice?notes.notices[row.notice]:undefined})
 }
 selection.sort((a,b)=>Number(!!b.reading)-Number(!!a.reading)||b.year-a.year||b.id-a.id)
 const n=selection.length,m=selection.reduce((a,r)=>a+r.edges.length,0)
 $('count').textContent=n+' paper'+(n===1?'':'s')+' · '+m+' path'+(m===1?'':'s')+' · '+selection.filter(r=>r.notice).length+' with a retraction notice'
 $('more').hidden=n<=limit;$('download').disabled=!n
 $('hits').replaceChildren()
 for(const r of selection.slice(0,limit)){
  const item=el($('hits'),'article','')
  el(item,'small',r.year+' / PMID '+r.id)
  el(item,'h3',r.title)
  for(const e of r.edges){
   const line=el(item,'div','');line.className='edge'
   link(line,names[e.source],pmid(e.source))
   line.append('  ·  '+state[e.status])
   for(const [label,kind] of e.markers||[])el(line,'div','Ref. '+label+' · '+kind)
  }
  if(r.reading)el(item,'p',r.reading)
  if(r.id==='30683847'){
   const a=el(item,'p','')
   link(a,'Deposited DOI ↗','https://doi.org/10.1158/1535-7163.MCT-17-0442')
   a.append('  /  ');link(a,'Yang’s DOI ↗','https://doi.org/10.1186/s12943-018-0874-1')
   a.append('  /  ');link(a,'Crossref record ↗','https://api.crossref.org/works/10.1038/s41419-019-1344-4')
  }
  if(r.notice){
   const note=el(item,'aside','')
   link(note,'Retraction notice · '+r.notice+' ↗',pmid(r.notice))
   el(note,'p',r.reason||'The notice and paper link to each other. The reason remains unverified.')
  }
  const links=el(item,'div','');links.className='flex'
  link(links,'PubMed ↗',pmid(r.id))
  if(r.pmc)link(links,'PMC ↗','https://pmc.ncbi.nlm.nih.gov/articles/'+r.pmc+'/')
  link(links,'Isolate this paper','#'+r.id)
 }
}
function reset(){
 $('scope').value='all';$('source').value='';$('query').value=''
}
function apply(){
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
 limit=12;draw()
}
function route(){
 if(/^#\d+$/.test(location.hash)){
  reset();$('query').value=location.hash.slice(1);draw();$('browse').scrollIntoView()
 }else draw()
}
window.addEventListener('hashchange',route)
$('reset').onclick=()=>{reset();apply()}
$('scope').onchange=$('source').onchange=apply
$('query').oninput=()=>{if($('scope').value==='review')$('scope').value='all';apply()}
$('more').onclick=()=>{limit+=24;draw()}
$('download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({snapshot:'2026-12-31',sources:names,records:selection},null,2)],{type:'application/json'}))
 a.download='citation-paths.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
route()

import {coverage} from './coverage.js'
const cover=$('coverage')
for(const [id,name] of [['','All four'],...Object.entries(names)]){
 const selected=records.map(r=>({...r,edges:r.edges.filter(e=>!id||id===e.source)})).filter(r=>r.edges.length)
 const c=coverage(selected)
 const d=el(cover,'div','')
 el(d,'strong',name+' · '+c.open+' of '+c.ids+' with XML')
 const track=el(d,'div',''),bar=el(track,'div','')
 track.style.cssText='height:7px;background:#454448;margin:6px 0'
 bar.style.cssText='height:100%;background:#bcd4e2;width:'+100*c.open/c.ids+'%'
 el(d,'p',c.notices+' citing papers with notices · '+c.links+' of '+c.paths+' citation paths')
}
