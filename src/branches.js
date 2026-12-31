import paths from '../cases/branches.json'
import weng from './weng-case.json'
const $=id=>document.getElementById(id)
const papers=new Map(weng.records.map(p=>[p.id,p]))
const labels={reuse:'Data reused',parallel:'Other evidence available',partial:'Related claim · needs review',other:'Different finding',broad:'Broader statement',range:'Numbered range',screen:'Automated screen',missing:'Text unavailable',preprint:'Preprint links'}
const notes={screen:'The article links this reference. The text screen did not flag the RNA name. Check the passage before drawing conclusions.',missing:'The citation index links these papers. We could not check the passage in the article XML.',range:'The paper falls inside a citation range. The range alone cannot identify which source supports each part of the statement.',preprint:'This record is outside the journal count. Check for a published version before counting it separately.'}
const examples=[['43004751','35747817','Other evidence'],['43004751','35567709','Data reused'],['36332600','34178644','A partial match'],['39744510','33054325','Wrong organ?'],['40863724','37173624','Four paths, one paper']]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key=r=>r.parent+'-'+r.id
const journal=paths.filter(x=>x.state!=='preprint')
const counts=new Map()
for(const x of journal)counts.set(x.id,(counts.get(x.id)||0)+1)
const byId=new Map(paths.map(x=>[key(x),x]))
let active,shown=[]
const pmid=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const link=(url,s)=>'<a rel="noopener" target="_blank" href="'+esc(url)+'">'+esc(s)+'</a>'
const pmc=(r,id)=>'https://pmc.ncbi.nlm.nih.gov/articles/'+r.pmc+'/#'+encodeURIComponent(id)
const button=(r,s)=>'<button data-key="'+key(r)+'">'+s+'</button>'
$('lane').innerHTML=examples.map(([id,parent,s])=>button({id,parent},s)).join('')
for(const p of papers.values())if(p.lost)$('parent').add(new Option(p.name+' · '+p.year+' · '+p.id,p.id))
for(const [k,v] of Object.entries(labels))$('kind').add(new Option(v,k))
$('trace').innerHTML=journal.slice().sort((a,b)=>Number(!!b.note)-Number(!!a.note)||Number(!!a.ref)-Number(!!b.ref)).map(x=>'<i class="'+(x.note?'read':x.ref?'':'open')+'"></i>').join('')
function highlight(){
 document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===active))
}
function render(r){
 active=key(r)
 const p=papers.get(r.parent)
 const url=r.state==='preprint'?'https://europepmc.org/article/PPR/'+r.id:pmid(r.id)
 const branches=paths.filter(s=>s.id===r.id&&s.parent!==r.parent)
 $('stage').innerHTML='<small>Weng → '+esc(p.name)+' → '+r.id+'</small><h2>'+esc(r.title)+'</h2>'+
 '<div class="grid"><div><small>01 / What '+esc(p.name)+' used</small><p>'+esc(p.reason)+'</p>'+
 link(p.passageLink||pmid(p.id),'First passage')+' · <a href="index.html?pmid=30580676&claim='+p.id+'">Tower</a></div>'+
 '<div><small>02 / What came next</small><p><b>'+labels[r.state]+'</b><br>'+esc(r.note||notes[r.state])+'</p>'+
 link(url,'Record')+(r.method?' · '+link('https://link.springer.com/article/10.1007/s13402-022-00678-5#ref-CR99','Publisher ref. 99'):'')+(r.anchor?' · '+link(pmc(r,r.anchor),'Section'):'')+(r.ref?' · '+link(pmc(r,r.ref),r.span?'Ref. in '+r.span:'Reference'):'')+
 (r.state==='parallel'?'<p>Also cited here · '+link(pmid('29458145'),'Huang')+' and '+link(pmid('33824474'),'Liu')+'</p>':'')+'</div></div>'+
 (papers.has(r.id)?'<p>This paper also cites Weng directly. '+esc(papers.get(r.id).reason)+'</p>':'')+
 (branches.length?'<p>Other paths into this paper</p><div class="flex">'+branches.map(s=>button(s,esc(papers.get(s.parent).name))).join('')+'</div>':'')+
 '<p style="margin:20px 0 0"><a href="#'+active+'">Link to this path</a></p>'
 highlight()
}
function filter(){
 const q=$('query').value.trim().toLowerCase(),k=$('kind').value,p=$('parent').value
 shown=(k==='preprint'?paths:journal).filter(r=>(!p||r.parent===p)&&
 [r.title,r.id,r.doi,r.note,r.parent,papers.get(r.parent).name].join(' ').toLowerCase().includes(q)&&
 (!k||k===r.state||k==='notes'&&r.note||k==='direct'&&papers.has(r.id)||k==='many'&&counts.get(r.id)>1))
 $('matches').innerHTML=shown.map(r=>button(r,'<small>'+esc(papers.get(r.parent).name)+' → '+r.id+' · '+labels[r.state]+'</small>'+esc(r.title))).join('')
 $('total').textContent=shown.length+' paths · '+new Set(shown.map(x=>x.id)).size+' records'
 $('matches').scrollTop=0
 $('save').disabled=!shown.length
 highlight()
}
for(const id of ['query','kind','parent'])$(id).oninput=filter
$('reset').onclick=()=>{for(const id of ['query','kind','parent'])$(id).value='';filter()}
$('save').onclick=()=>{
 const obj=shown.map(r=>({...r,firstClaim:papers.get(r.parent).reason,direct:papers.has(r.id),status:labels[r.state],interpretation:r.note||notes[r.state]}))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
 a.download='weng-paths.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function visit(){
 render(byId.get(location.hash.slice(1))||byId.get('35747817-43004751'))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-key]')
 if(!b)return
 location.hash=b.dataset.key
 render(byId.get(b.dataset.key))
 $('stage').focus({preventScroll:true})
 $('stage').scrollIntoView({block:'start'})
})
window.addEventListener('hashchange',visit)
visit();filter()
