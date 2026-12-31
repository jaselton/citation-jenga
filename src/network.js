import {showMarkers} from './jiang-proof.js'
const {nodes,direct,claims}=NETWORK_DATA
const $=id=>document.getElementById(id)
const papers=new Map(direct.map(p=>[p.id,p]))
const all=Object.entries(nodes).sort(([a,x],[b,y])=>y.paths.length-x.paths.length||Number(b)-Number(a))
const add=(parent,tag,text,cls='')=>{
 const el=document.createElement(tag)
 el.textContent=text;el.className=cls;parent.append(el);return el
}
const jump=(parent,title,url)=>{
 const a=add(parent,'a',title+' ↗')
 a.href=url
 if(url.startsWith('https://')){a.rel='noreferrer';a.target='_blank'}
}
const pub=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const claimURL=i=>'./index.html?pmid=26338273&claim='+claims[i-1]
const label=id=>papers.get(id).name+' '+papers.get(id).year
const params=new URLSearchParams(location.search)
let branch=claims.indexOf(params.get('claim'))+1,page=0,results=[]
const target=params.get('paper')
if(target&&Object.hasOwn(nodes,target)){$('search').value=target;$('scope').value='all'}
for(const [k,id] of claims.entries()){
 const i=k+1
 const rows=all.flatMap(([,x])=>x.paths.filter(e=>e.i===i))
 const n=rows.filter(e=>e.checked).length
 const button=add($('branches'),'button',i+' · '+label(id))
 add(button,'span',n+' screened · '+(rows.length-n)+' open')
 const bar=add(button,'div','','bar')
 for(const w of [n,rows.length-n])add(bar,'i','').style.width=(100*w/rows.length)+'%'
 button.onclick=()=>{branch=branch===i?0:i;$('scope').value='paths';$('search').value='';filter()}
}
function filter(){
 const q=$('search').value.trim().toLowerCase(),scope=$('scope').value
 if(['all','outside','range'].includes(scope))branch=0
 Array.from($('branches').children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k+1===branch)))
 const context=$('claim');context.replaceChildren()
 if(branch){
   const paper=papers.get(claims[branch-1])
   jump(context,'Pull claim '+branch,claimURL(branch))
   add(context,'p',paper.reason)
 }
 results=[]
 for(const [id,{meta,via,paths}] of all){
   if(q&&![id,...meta].join(' ').toLowerCase().includes(q))continue
   if(scope==='many'&&paths.length<2||scope==='outside'&&paths.length)continue
   const matches=paths.filter(r=>(!branch||r.i===branch)&&(scope!=='audit'||r.audit)&&(scope!=='fixed'||r.previous)&&(scope!=='doi'||r.audit?.otherDOI)&&(scope!=='read'||r.audit?.reading)&&(scope!=='open'||!r.checked)&&(scope!=='checked'||r.checked)&&(scope!=='range'||r.status==='Range inferred')&&(scope!=='verified'||r.recheck)&&(scope!=='nohit'||r.tag==='No term hit')&&(scope!=='hit'||r.tag==='Term hit'))
   if(!matches.length&&!['all','outside'].includes(scope))continue
   results.push({id,meta,via,paths:matches})
 }
 page=0;draw()
}
function draw(){
 const start=page*20,pages=Math.ceil(results.length/20)
 const total=results.reduce((n,x)=>n+x.paths.length,0)
 $('count').textContent=results.length.toLocaleString('en-US')+(results.length===1?' paper · ':' papers · ')+total.toLocaleString('en-US')+(total===1?' claim path':' claim paths')+' in view'
 $('page').textContent=pages?(page+1)+' / '+pages:'No matches'
 $('prev').disabled=page===0;$('next').disabled=page+1>=pages;$('save').disabled=!pages
 const list=$('list');list.replaceChildren()
 for(const {id,meta,via,paths} of results.slice(start,start+20)){
   const d=add(list,'details',''),summary=add(d,'summary',meta[2])
   add(summary,'span',[meta[0],meta[1],id,paths.length?(paths.length===1?'Claim ':'Claims ')+paths.map(p=>p.i).sort((a,b)=>a-b).join(', '):'Outside the 18 branches'].join(' · '))
   d.open=id===target
   jump(d,'PubMed',pub(id));d.append(' · ');jump(d,'Paper link','./network.html?paper='+id)
   for(const p of paths){
     const card=add(d,'article','',p.checked?'':'wait')
     add(card,'small',p.status+(p.ref?' · Ref '+p.ref:''))
     const source=papers.get(claims[p.i-1])
     add(card,'h3','Claim '+p.i+' · '+label(source.id))
     add(card,'p',source.reason)
     if(!p.audit?.reading)add(card,'p',p.note||p.tag||'No further detail')
     if(p.previous)add(card,'p','The saved link went to follow-up reference '+p.previous.ref+'. Reference '+p.ref+' is the original trial.')
     if(p.audit)showMarkers(card,p.audit)
     if(p.recheck){
       add(card,'strong','Rechecked in original XML · '+p.recheck.markers+' citation markers')
       add(card,'p',p.recheck.note)
       const proof=add(card,'details','')
       add(proof,'summary','Source fingerprint')
       jump(proof,'Archived XML',p.recheck.source)
       add(proof,'p','SHA-256 '+p.recheck.sha256)
     }
     if(p.url?.startsWith('https://')){jump(card,'Check source',p.url);card.append(' · ')}
     jump(card,'View claim',claimURL(p.i))
   }
   const other=via.filter(v=>!claims.includes(v))
   if(other.length){
     add(d,'p','Additional direct papers outside the 18 branches')
     for(const v of other){jump(d,label(v),pub(v));d.append(' ')}
   }
 }
}
$('reset').onclick=()=>{branch=0;$('scope').value='paths';$('search').value='';filter()}
$('scope').onchange=filter;$('search').oninput=filter
for(const [k,step] of [['prev',-1],['next',1]])$(k).onclick=()=>{page+=step;draw();$('count').scrollIntoView()}
$('save').onclick=()=>{
 const payload={source:'26338273',scope:$('scope').value,claim:branch||null,claims,results}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}))
 a.download='jiang-paths.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
filter()
if(target&&Object.hasOwn(nodes,target))$('count').scrollIntoView()

import {crosslinks} from './crosslinks.js'
crosslinks({$,add,jump,label,papers,claims,pub,claimURL})
