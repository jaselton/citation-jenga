import directProof from '../cases/jiang-direct.json'
import {showMarkers} from './jiang-proof.js'
import {pagination} from './pagination.js'
let pageInfo
import {timeline} from './chronology.js'
let historyData
import {openNotebook} from './notebook-ui.js'
let notebook
import {extension} from './branch.js'
import {grantsFor,projectOverlap,mountGrants} from './grants.js'
import grants from './grants.json'
import scopes from './scope.json'
let publicationRecord
import {mountNotices} from './notices.js'
import cached from './notices.json'
import {ready} from './fall.js'
import originalAudits from './audit.json'
import keto from './keto-case.json'
import yu from './yu-case.json'
import weng from './weng-case.json'
import zhao from './zhao-case.json'
import liu from './liu.json'
import {liuSummary} from './liu.js'
const audits=[...originalAudits,liu]
let whole=false
import {drawn,clears} from './timing.js'
import {setup} from './studio.js'
import {resolve,parse,citations,contexts,openPapers} from './live.js'
import {mountInfluence} from './influence.js'
import {fit,D,parseTrials,influence} from './stats.js'
import data from './data.json'
const $=id=>document.getElementById(id),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),fmt=x=>x.toLocaleString('en-US'),f=x=>x.toFixed(3)
const url=x=>x.href?x.href:x.id?'https://pubmed.ncbi.nlm.nih.gov/'+encodeURIComponent(x.id)+'/':x.doi?'https://doi.org/'+encodeURIComponent(x.doi):x.pmc?'https://pmc.ncbi.nlm.nih.gov/articles/'+encodeURIComponent(x.pmc)+'/':'https://openalex.org/'+encodeURIComponent(x.key)
const label=x=>[x.name,x.year].filter(Boolean).join(' '),link=x=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url(x))+'">'+esc(x.id?'PMID '+x.id:x.doi||x.pmc||x.key)+' ↗</a>'
const trials=data.trials.map((v,i)=>({...v,name:D[i].name,year:D[i].year})),review={id:'36345522',doi:'10.1016/j.heliyon.2022.e11290',name:'Cheema',year:2022,title:'Vitamin D supplementation for the prevention of total cancer incidence and mortality: An updated systematic review and meta-analysis.'}
const jiang={id:'26338273',doi:'10.1038/leu.2015.240',name:'Jiang',year:2016,title:'SAR650984 directly induces multiple myeloma cell death via lysosomal-associated and apoptotic pathways, which is further enhanced by pomalidomide.'}
let automatic=false,only=false,checked=[],audioCtx,beeps=-1;let scene,S,list=[],pool,selected=-1,run=0,t=0,duration=4,rev=0,report='',last='',busy=0
try{scene=setup($('view'),i=>inspect(i,true),from=>play(true,from))}catch(e){$('view').hidden=true;$('stage').insertAdjacentHTML('afterbegin','<p>WebGL unavailable. Pull source to run the numerical test and inspect the ledger.</p>')}
const trialIndex=s=>trials.findIndex(x=>x.id===s.id||x.doi===s.doi?.toLowerCase())
function matches(x,v){return x.id===v||x.doi===v}
async function load(raw,target,scope=false){
 stop()
 waiting=true
 $('share').disabled=true
 $('loaded').hidden=true
 $('paging').replaceChildren()
 $('source').textContent=''
 mountNotices($('notices'))

 const id=++rev
 if(S)$('scan').disabled=!S.id||!list.some(a=>!a.fixed)
 $('message').textContent='Looking up the source and its citations…'
 try{
 let v=parse(raw)
 const route=new Map([['40082415','survival'],['10.1038/s41408-025-01253-5','survival'],['42974505','orchid'],['10.1002/ece3.74546','orchid']])
 if(route.has(v)&&new URLSearchParams(location.search).get('view')!=='citations'){
   location.href='./'+route.get(v)+'.html'
   return
 }
 let s=[jiang,keto.source,yu.source,zhao.source,weng.source,...trials,review,...audits].find(x=>matches(x,v))||await resolve(v)
 if(id!==rev)return
 let idx=trialIndex(s),meta,model=null
 $('message').textContent='Loading citation records…'
 if(s.items)meta={list:s.items.map(a=>({...a,lost:scope&&a.dependent})),total:s.items.length,index:'Europe PMC · 31 Dec 2026'}
 else if(s.id===keto.source.id)meta={list:keto.records.map(r=>({...r})),total:keto.records.length,index:'KETO-CTA audit · 31 Dec 2026'}
 else if(s.id===yu.source.id)meta={list:yu.records.map(r=>({...r})),total:yu.records.length,index:'Yu audit · 31 Dec 2026'}
 else if(s.id===weng.source.id)meta={list:weng.records.map(r=>({...r})),total:weng.records.length,index:'Weng audit · 31 Dec 2026'}
 else if(s.id===zhao.source.id)meta={list:zhao.records.map(r=>({...r})),total:zhao.records.length,index:'Zhao audit · 31 Dec 2026'}
 else if(s.id===jiang.id)meta={list:data.jiang.map(r=>({...r,fixed:true})),total:175,index:'Jiang audit · expanded review'}
 else if(s.id===trials[2].id)meta={list:data.neale.map(x=>({id:x.source==='MED'?x.id:'',pmc:x.source==='PMC'?x.id:'',key:x.source+'/'+x.id,title:x.title,name:x.authorString?.split(',')[0]||'Paper',year:x.pubYear})),total:data.neale.length,index:'Europe PMC · fixed snapshot'}
 else meta=await citations(s)
 if(id!==rev)return
 if(idx>=0){
  model={rows:D,index:idx,title:'Cancer mortality · Figure 3',example:true}
  let known=meta.list.some(x=>x.id===review.id||x.doi===review.doi)
  meta.list=[{...review,pool:true,fixed:true,reason:'Figure 3 includes this trial in the pooled risk ratio. The estimate is recalculated when the trial is removed. A change in the interval is a sensitivity result.'},...meta.list.filter(x=>x.id!==review.id&&x.doi!==review.doi)]
  if(!known)meta.index+=' + curated Cheema link'
 }
 whole=!!s.items&&scope;S=s;list=meta.list;pool=model;only=false;checked=[]
 $('matches').classList.remove('active');$('scanInfo').textContent=''
 $('scan').disabled=!s.id||!list.some(a=>!a.fixed);$('scan').textContent='Check open text'
 report=meta.index+' · '+fmt(list.length)+' shown'+(meta.total===null?' · total unknown':(' · '+fmt(meta.total)+' indexed'))
 $('message').textContent=meta.total===null?'The citation index did not respond. No network is shown.':meta.total===0?'No direct citations in the selected index. The yellow source stands alone.':''
 pageInfo=idx<0?meta.pageInfo:undefined
 pagination($('paging'),S,idx<0?meta:null,changePage)
 if(pageInfo&&pageInfo.pages>1)report+= ' · Records '+pageInfo.start+'–'+pageInfo.end
 identifier=v;claim='';present()
 notebook=openNotebook(S,list,S.items&&!whole?'images':'study',i=>inspect(i,true))
 historyData=timeline($('chronology'),isJ()?list:null,i=>inspect(i,true))
 mountGrants($('projects'),grants,s,list,i=>inspect(i,true))
 publicationRecord=mountNotices($('notices'),s,cached,scopes)
 $('filter').value='';$('coverage').textContent=report
 $('counts').value='';$('outcome').value=''
 waiting=false
 $('share').disabled=false
 const index=(curated()||whole)&&target?list.findIndex(x=>x.lost&&x.id===target):-1
 rebuild();inspect(index>=0?index:list.length?0:-1,false,index>=0)
 if(target&&index<0)$('message').textContent='That claim was not found. Showing the whole tower.'
 if(index>=0){
  const button=document.createElement('button')
  button.id='sharedClaim';button.className='link';button.textContent='Shared claim · '+label(list[index])+' ↘'
  button.onclick=()=>inspect(index,true);$('source').append(button)
 }
 if(S.id===review.id){
 let btn=document.createElement('button');btn.textContent='Test a trial inside Figure 3 ↗';btn.onclick=()=>{$('query').value=trials[2].id;load(trials[2].id)}
 $('source').append(btn);btn.style.marginBottom='14px'
 }

 if(!S.items&&idx<0&&S.id&&!curated()&&list.length){automatic=true;$('scan').click();automatic=false}
 }catch(e){if(id===rev){waiting=false;$('loaded').hidden=true;$('share').disabled=true;$('message').textContent=e.message.replace(' The previous map is still shown.','')}}
}
function changePage(meta){
 stop();rev++
 list=meta.list;pageInfo=meta.pageInfo
 report=meta.index+' · Records '+pageInfo.start+'–'+pageInfo.end+' of '+fmt(meta.total)
 $('coverage').textContent=report
 $('filter').value='';$('matches').classList.remove('active');$('matches').setAttribute('aria-pressed','false')
 $('scanInfo').textContent='';$('scan').textContent='Check open text';$('scan').disabled=!S.id
 $('message').textContent=''
 only=false;checked=[];claim=''
 notebook=openNotebook(S,list,'study',i=>inspect(i,true))
 mountGrants($('projects'),grants,S,list,i=>inspect(i,true))
 rebuild();inspect(0)
}
let layoutSeed=Number(new URLSearchParams(location.search).get('layout'))>>>0||37
$('shuffle').onclick=()=>{
 layoutSeed=crypto.getRandomValues(new Uint32Array(1))[0]||1
 const idx=selected
 rebuild();inspect(idx);updateLink()
}
function rebuild(){
 storyKey=''
 cancelAnimationFrame(run);run=0;last=''
 duration=scene?.build(S.items&&!whole?S.fig:label(S),list,layoutSeed,curated()&&!pool)||(curated()?clears(list.filter(x=>x.lost).length-1,list.filter(x=>x.lost).length)+6.2:8)
 ledger();modelPanel();seek(0)
}
function modelPanel(){
 $('model').hidden=curated()||!!S.items
 $('model').innerHTML=(pool?'<details id="data"><summary>Trial data · '+pool.rows.length+' rows</summary><div id="rows"></div></details>':'')+'<button class="link" id="custom">Add trial counts ↗</button>'+(pool&&!pool.example?'<button class="link" id="clear">Clear model</button>':'')
 if(pool)mountInfluence($('model'),pool)
 $('custom').onclick=()=>{$('bad').textContent='';$('edit').showModal()}
 if($('clear'))$('clear').onclick=()=>{stop();pool=trialIndex(S)>=0?{rows:D,index:trialIndex(S),title:'Cancer mortality · Figure 3',example:true}:null;modelPanel();storyKey=last='';seek(0)}
}
function stats(removed){
 if(isKeto())return '<hr><h3>Two studies, two different questions</h3><p>The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11450898/#tbl1">earlier comparison</a> measured plaque at one point in time. The <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12418260/#tbl3">retracted analysis</a> examined change over time. The first cannot answer the second question.</p>'
 if(isYu())return '<hr><h3>What still stands?</h3><p>Xiong cites two studies for one statement. <a href="https://pubmed.ncbi.nlm.nih.gov/15464724/" target="_blank" rel="noreferrer">Caron et al.</a> independently report the Rac1 result. The citation to Yu can come out without removing that support.</p><p>Du and Kim report separate muscle and liver experiments. The blue blocks cover only their references to earlier kidney findings.</p>'
 if(isW())return '<hr><h3>Why one marker stays</h3><p>Oketch lists LINC01133 twice. Remove Weng from row 11 and the marker remains in row 24. Lin’s original spreadsheet includes it at E23. All 50 names in that row match.</p><p class="sub">This verifies membership in a list. The downstream analysis has not been rerun.</p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11351975/" target="_blank" rel="noreferrer">Oketch · Supplementary Table S1 ↗</a><br><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7523332/" target="_blank" rel="noreferrer">Lin · Supplementary Table S2 ↗</a>'
 if(isZ())return '<hr><h3>Did stage differ?</h3><p>Gao cites Zhao at reference 27. The published table reports p = 0.000. Its counts give p = 0.791 with Pearson’s test and p = 0.808 with an exact test.</p><a href="./zhao.html">Recalculate all eight comparisons →</a>'
 if(S===liu)return liuSummary(list)
 if(S.items){
 const links=list.filter(a=>a.dependent)
 const review=list.flatMap((a,i)=>a.priority?['<button class="auditrow" data-review="'+i+'" data-jump="'+i+'"><strong style="color:#d7b6fc">'+esc(label(a))+' ↘</strong> · '+esc(a.tag)+'</button>']:[]).join('')
 const reviewBox=review?'<hr><h3>Still under review</h3><p class="sub">Lavender means unresolved. We could check the citation and abstract, but the full paragraph is missing.</p>'+review:''
 return reviewBox+'<hr><a href="./figures.html">Compare original panels ↗</a><h3>'+esc(S.fig)+' · What matched?</h3><p>'+esc(S.match)+'</p><p class="sub">Aligned pixel correlation '+S.values.join(' / ')+'. This measures similarity, not the likelihood of misconduct.</p><div class="flex">'+S.images.map((h,i)=>'<a target="_blank" rel="noopener" href="'+esc(h)+'">'+(S.images.length===1?'Open figure':S.values.length===2?['Zhang 4','Yang 5'][i]:['Figure 6','Figure 8'][i])+' ↗</a>').join('')+'</div><p>'+esc(S.limit)+'</p><h3>'+links.length+' verified sole-citation statement'+(links.length===1?'':'s')+'</h3>'+links.map((a,i)=>'<button class="auditrow" data-jump="'+i+'"><strong class="'+(whole?'blue':'')+'">'+(a.added?'New · ':'')+esc(label(a))+' ↘</strong><br>'+esc(a.reason)+'</button>').join('')+'<details><summary>How we checked</summary><p>We aligned published images using local features and compared overlapping pixels. We screened direct citation passages for related terms and checked selected statements against the source. We counted the relevant experimental result, including the tissue outcome shown alongside the matched images. A broader mechanism or a different experiment does not qualify. Only a statement that cites this paper alone for that result falls in the whole-study simulation. A sole citation does not rule out evidence elsewhere. No pooled effect was identified for recalculation.</p></details>'
 }
 const totalLosses=list.filter(x=>x.lost).length
 const missing=list.filter(x=>!x.hasContext).length
 if(!pool&&isJ())return removed&&totalLosses<=drawn(t,totalLosses)?
 '<hr><h3>Why '+totalLosses+' claims count</h3><p><b>'+(list.length-totalLosses-missing)+'</b> papers cited Jiang, but we couldn’t establish that their claims depended on Jiang alone.</p><p><b>'+missing+'</b> had no available passage to check.</p>':
 '<hr><h3>How to read the blocks</h3><p>A blue block slides out when a claim loses its source. Other results in that same paper can still stand.</p>'
 if(!pool)return '<hr><h3>No linked effect estimates</h3><p>To recalculate a pooled risk ratio, add the source trial and at least two comparable trials. Citation counts alone cannot estimate an effect.</p>'
 const a=fit(pool.rows),b=removed?fit(pool.rows,pool.index):a
 const scale=Math.max(.25,...[a.lo,a.hi,b.lo,b.hi].map(x=>Math.abs(Math.log(x))*1.14)),pos=x=>50+50*Math.log(x)/scale
 const plot=(x,cl)=>'<div class="chart '+cl+'"><i style="left:'+pos(x.lo)+'%;width:'+(pos(x.hi)-pos(x.lo))+'%"></i><b style="left:'+pos(x.rr)+'%"></b></div>'
 const interval=x=>f(x.lo)+' – '+f(x.hi)
 const sign=x=>x.lo>1?'above':x.hi<1?'below':'includes'
 $('rows').innerHTML='<p>Events / total · A vs B</p>'+pool.rows.map((x,i)=>'<div class="row"><span>'+esc(x.name)+' '+(x.year||'')+'<br>'+x.a+'/'+x.n+' vs '+x.c+'/'+x.m+'</span>'+(i===pool.index?'<em>'+(removed?'Out':'Source')+'</em>':pool.example?'<button data-trial="'+i+'">Select</button>':'')+'</div>').join('')
 return '<hr><small>'+esc(pool.title)+(pool.example?'':' · custom data')+'</small><div class="row"><div class="metric mint">'+f(b.rr)+'</div><span>Risk ratio<br><span class="sub">'+b.k+' trials · '+fmt(b.N)+' people</span></span></div>'+plot(b,'mint')+'<div class="row"><span>95% CI</span><b>'+interval(b)+'</b></div><div class="row"><span>I² '+b.h.toFixed(1)+'%</span><span>p '+(b.p<.001?'&lt; 0.001':f(b.p))+'</span></div><p class="sub">Original RR '+f(a.rr)+' · '+interval(a)+'</p>'+plot(a,'')+'<div class="sub">Center line = 1 · Both intervals use the same log scale.</div><p class="callout">'+(removed?(sign(a)!==sign(b)?(sign(a)==='includes'?'The original interval included 1. ':'The original interval excluded 1. '):'')+(sign(b)==='includes'?'The interval includes 1.':'The interval lies '+sign(b)+' 1.')+' Exploratory exclusion.':'Pull '+esc(S.name)+' to remove '+fmt(pool.rows[pool.index].n+pool.rows[pool.index].m)+' participants and recalculate.')+'</p>'+(pool.example?link(review):'<small>User-supplied counts</small>')
}
function seek(v){
 t=Math.min(duration,Math.max(0,v));scene?.draw(t)
 let removed=t>=.92,n=list.filter(a=>a.lost).length,gone=curated()?drawn(t,n):Math.min(n,Math.max(0,Math.floor((t-.92)/.18)+1)),cache=removed+'-'+gone+'-'+scene?.collapsed()
 $('rail').value=1000*t/duration;$('timer').textContent=t.toFixed(1)+' s'
 $('pull').textContent=t?'Replay':S.items?(whole?'Pull study':'Pull images'):'Pull '+(S.name||'source').split(' ')[0].slice(0,16)
 $('pause').textContent=run?'Ⅱ':'▶'
 if(cache===last)return;last=cache
 if(run&&audioCtx&&removed&&beeps!==gone){
 beeps=gone
 for(let freq of [840,1320,2630,3620,4910]){
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t0=audioCtx.currentTime+.04*Math.random()
  o.frequency.value=freq*(.94+Math.random()*.12);o.connect(g);g.connect(audioCtx.destination)
  g.gain.setValueAtTime(.009,t0);g.gain.exponentialRampToValueAtTime(.00001,t0+.12+Math.random()*.28);o.start(t0);o.stop(t0+.42)
 }
}
 explain(removed,gone,n)
 $('status').textContent=removed?(S.items&&!whole?'Images out':'Source out'):'Intact'
 $('numbers').innerHTML='<div class="row"><div><div class="metric">'+fmt(list.length-gone)+'</div>'+(removed&&gone===n?'No loss verified':removed?'Still in view':'Citing records')+'</div><div><div class="metric blue">'+gone+'</div>'+(S.items?'Statements losing a source':'Claims losing support')+'</div></div>'+stats(removed)
 $('caption').textContent=curated()&&!pool?'Blue blocks represent '+n+' claims. Clear blocks are structural. See Evidence for the citation review.':scene?.collapsed()?'The stack lost support. Only marked statements count as citation losses.':!removed?'Slide yellow sideways. Shuffle changes which blocks sit next to each other.':S.items?(whole?'Hypothetical removal only. Only highlighted claims lose their citation.':'Only the matched images come out. Neither intent nor the validity of the underlying data can be inferred.'):isJ()?(removed?'Select a statement in Evidence below to see what changed.':'Tap a block to read its evidence. Drag sideways to rotate.'):(removed?(gone?gone+' claim blocks released. ':'')+(pool?'Recalculated without the selected trial. ':'')+(n?'A falling claim does not invalidate a paper.':'No additional loss of support established. Unreviewed papers do not count as losses.'):'Drag the yellow block out. Select a glass block to inspect evidence, or drag the background to orbit.')
}
$('sound').onclick=async()=>{if(audioCtx){audioCtx.close();audioCtx=null}else{audioCtx=new AudioContext();await audioCtx.resume()}$('sound').textContent=audioCtx?'Sound on':'Muted'}
function stop(){cancelAnimationFrame(run);run=0;$('pause').textContent='▶'}
function play(restart=false,from=0){
 stop();if(!S||waiting||$('loaded').hidden)return
 if(restart||t>=duration){t=from;beeps=-1}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){seek(duration);return}
 const start=performance.now()-t*1000
 function tick(now){seek((now-start)/1000);if(t>=duration)stop();else run=requestAnimationFrame(tick)}
 run=requestAnimationFrame(tick)
}
function countsPanel(){
 if(isKeto()){
  $('countsPanel').innerHTML='<hr><h3>Eleven records, eight passages checked</h3><p>Two discussion statements name only the retracted study. Six other records include a debate, background or additional sources. We still need the passages from three papers.</p><p>Reference 35 in one review mixes details from three records. <a href="./batch.html#locations">Check each field →</a></p>'
  return
 }
 if(isYu()){
  $('countsPanel').innerHTML='<hr><h3>Ten records, eight papers</h3><p>Two records are editorial notices. Four papers have passages we checked. Two cite Yu alone for a specific kidney finding. Two keep another source for the statement we checked. Four passages remain unresolved.</p><p>Kim submitted the liver paper before the concern. It was accepted May 11, 2026 and published July 30. The retraction appeared online May 18.</p>'
  return
 }
 if(isW()){
  $('countsPanel').innerHTML='<hr><h3>29 citations reviewed</h3><p>23 papers have direct markers, one includes Weng in a range, and five passages remain unavailable. Fourteen papers cite Weng alone for a specific statement. Each gets one blue block. Other evidence may support the same statement elsewhere.</p><a href="branches.html">Follow 411 paths to later papers →</a>'
  return
 }
 if(isZ()){
  $('countsPanel').innerHTML='<hr><h3>What we checked</h3><p>12 indexed citations · 7 with passages · 5 unresolved. Four papers use Zhao alone for at least one specific statement. Only those four get blue blocks. All four appeared before the retraction.</p>'
  return
 }
 if(S.items){
 if(S===liu){
    const found=list.filter(a=>a.hasContext).length
    $('countsPanel').innerHTML='<hr><h3>What we checked</h3><p>'+found+' of '+list.length+' records screened · '+(list.length-found)+' without a passage.</p><p class="sub">45 XML records, including two inferred ranges, plus one published text check. Two preprints are in the index. One may overlap a journal article.</p>'
    return
 }
 const n=list.filter(a=>a.hasContext).length,ex=list.filter(a=>a.method==='Indexed excerpt').length,added=list.filter(a=>a.added).length
 $('countsPanel').innerHTML='<hr><h3>What we checked</h3><p>'+(n-ex)+' links with article text · '+ex+' indexed excerpts · '+(list.length-n)+' without a passage.</p><p class="sub">'+added+' new sole-citation '+(added===1?'link':'links')+'. Excerpts alone never trigger a fall. Some links remain unresolved.</p>'
 return
 }
 const count=list.filter(a=>a.passages?.length).length
 $('countsPanel').innerHTML='<hr><div class="sub">'+(S.id==='26338273'?list.filter(x=>x.hasContext).length+' citations with passages · '+list.filter(x=>!x.hasContext).length+' unassessed':count+' with retrieved passages · '+list.filter(a=>a.reason&&!a.fixed).length+' personal decisions')+'</div>'
}
function ledger(){
 countsPanel()
 scene?.refresh();let q=$('filter').value.trim().toLowerCase()
 $('papers').innerHTML=list.map((a,i)=>(!only||withContext(a))&&[a.title,label(a),a.id,a.doi,...(grantsFor(grants,a.id)||[]).map(p=>p.core),a.status,a.reason,a.added?'new':'',a.method,a.tag].join(' ').toLowerCase().includes(q)?'<button data-paper="'+i+'" class="'+(selected===i?'active':'')+'"><small class="'+(a.pool?'mint':a.lost?'blue':'')+'">'+((a.added?'New · Sole citation':a.status)|| (a.pool?'Pooled data':a.lost?(a.fixed?'Source lost on pull':'Your dependency'):a.fixed?(a.hasContext?'Context located':'Unchecked'):a.reason?'Reviewed locally':a.passages?.length?'Passage found':'Unassessed'))+' · '+esc(label(a))+'</small><span>'+esc(a.title)+'</span></button>':'').join('')||'<p>'+(list.length?'No matching papers.':'No citing records loaded. This does not establish absence of citations.')+'</p>'
}
$('matches').onclick=()=>{only=!only;$('matches').setAttribute('aria-pressed',String(only));$('matches').classList.toggle('active',only);ledger()}
$('scan').onclick=async()=>{
 const id=rev,btn=$('scan'),txt=$('scanInfo'),limit=automatic?3:6
 btn.disabled=true;txt.textContent='Finding open articles in this set…'
 try{
  let articles=await openPapers(S,list)
  if(id!==rev)return
  let batch=articles.filter(a=>!checked.includes(a)&&!a.passages).slice(0,limit)
  let work=batch.slice()
  async function next(){
   while(work.length&&id===rev){
    let a=work.shift();await new Promise(r=>setTimeout(r,400));if(id!==rev)return
    try{a.passages=await contexts(S,a)}catch{a.error='Automatic scan could not match a passage. Inspect the linked article.'}
    if(id!==rev)return
    checked.push(a);ledger()
    if(a===list[selected]&&$('note')&&!$('note').value&&!document.activeElement?.closest('.reviewNote'))inspect(selected)
    txt.textContent=checked.length+' checked · '+list.filter(a=>a.passages?.length).length+' with possible matches'
   }
  }
  await next()
  if(id!==rev)return
  const left=articles.filter(a=>!checked.includes(a)&&!a.passages).length
  btn.textContent=left?'Check next '+Math.min(left,6):'Check again'
  txt.textContent=articles.length+' open candidates · '+checked.length+' scanned · '+left+' waiting. Select With context to review. No automatic collapse.'
  if(!left)checked=[]
 }catch(e){if(id===rev)txt.textContent='Open-text search unavailable. Select a paper to check individually.'}
 finally{if(id===rev)btn.disabled=false}
}
function inspect(i,scroll=false,explicit=scroll){
 if(explicit)$('sharedClaim')?.remove()
 claim=(curated()||whole)&&explicit&&list[i]?.lost?list[i].id:'';updateLink()
 selected=i;scene?.highlight(i);ledger()
 if(curated())showCase(list[i]?.lost?i:0)
 const a=list[i],panel=$('detail')
 if(!a){panel.innerHTML='<h2>Source record</h2><p>'+esc(S.title)+'</p>'+link(S);return}
 panel.innerHTML='<small>Block '+(i+1)+' / '+list.length+'</small><h3>'+esc(a.title)+'</h3>'+link(a)+(a.indexLink?'<p><a target="_blank" rel="noopener" href="'+esc(a.indexLink)+'">Citation index record ↗</a></p>':'')+(S.items&&a.dependent?'<p class="sub">Only the whole-study test removes this citation. The image match alone cannot establish a loss of support.</p>':'')+'<hr><h3>'+(a.status?(a.dependent?(whole?'Loses its cited source':'Still cites the study'):a.status):a.pool?'Quantitative input':a.lost?'Claim loses support':a.fixed?(a.hasContext?'No dependency established':'Citation passage unavailable'):'Check the cited statement')+'</h3><p>'+esc(a.reason||'A citation links these two records. Its role is unresolved.')+'</p>'+(a.ref?'<p>Reference '+esc(a.ref)+' · '+esc(a.loc)+'</p>':'')
 if(S.id==='26338273'&&directProof[a.id]){
   const {references,...file}=directProof[a.id]
   showMarkers(panel,{...file,...references['26338273']})
 }
 if(a.passageLink)panel.innerHTML+='<p><a target="_blank" rel="noreferrer" href="'+esc(a.passageLink)+'">Read cited passage ↗</a>'+(a.corroboration?' · <a target="_blank" rel="noreferrer" href="'+esc(a.corroboration)+'">'+esc(a.corroborationLabel||'Separate evidence')+' ↗</a>':'')+'</p>'
 if(a.key?.startsWith('PPR/'))panel.innerHTML+='<p class="sub">Preprint record · '+esc(a.key)+'</p>'
 if(a.priority)panel.innerHTML+='<h3>What remains supported?</h3><p>'+esc(a.remaining)+'</p><h3>What needs checking?</h3><p>'+esc(a.verify)+'</p><a href="https://doi.org/'+esc(S.doi)+'" target="_blank" rel="noopener">Original experiment ↗</a>'
 if(S.items&&a.method==='Indexed excerpt')panel.innerHTML+='<p class="sub">This excerpt was indexed by Semantic Scholar. The surrounding article text still needs verification.</p>'
 if((curated()||whole)&&a.lost){
 const b=document.createElement('button');b.textContent='Share this claim ↗'
 b.onclick=()=>{claim=a.id;updateLink();openShare()};panel.append(b)
 }
 if(!a.fixed){
 panel.innerHTML+='<button id="find">Find open passages</button><div id="snips"></div><hr><label>Local review · claim, page and evidence<textarea id="note" rows="3" placeholder="Which conclusion needs this exact source? What separate evidence remains?">'+esc(a.reason||'')+'</textarea></label><div class="flex tight"><button id="yes">Mark dependent</button><button id="no">No dependency</button><button class="link" id="undo">Clear</button></div><p id="why" class="sub">Your judgments apply to this session only. Cite the passage and check alternatives first.</p>'
 function show(){if(list[selected]!==a)return;$('snips').innerHTML=a.passages?.length?'<p class="mint">Possible matches · check the full section and grouped citations.</p>'+a.passages.map(x=>'<p class="callout">'+esc(x)+'</p>').join(''):'<p>'+esc(a.error||'')+'</p>'}
 show()
 $('find').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='Checking PMC…';try{a.passages=await contexts(S,a)}catch(err){a.error=err.name==='AbortError'?'Request timed out.':err.message.includes('passage')||err.message.includes('PMC')?err.message:'Open XML unavailable. Use the article link to review the passage.'}finally{b.disabled=false;b.textContent='Find open passages';show();ledger()}}
 function mark(lost){let reason=$('note').value.trim();if(lost!==null&&!reason){$('why').textContent='Add the supporting passage or locator and your reasoning first.';return}a.lost=!!lost;a.reason=lost===null?'':reason;rebuild();inspect(i)}
 $('yes').onclick=()=>mark(true);$('no').onclick=()=>mark(false);$('undo').onclick=()=>mark(null)
 }
 if(grantsFor(grants,a.id)?.length){
   const grantInfo=document.createElement('details')
   mountGrants(grantInfo,grants,a,[],()=>{})
   panel.append(grantInfo)
 }
 if(a.pmc&&/^PMC\d+$/.test(a.pmc)){const anchor=document.createElement('a');anchor.href='https://pmc.ncbi.nlm.nih.gov/articles/'+a.pmc+'/';anchor.textContent=' Open PMC article ↗';anchor.target='_blank';anchor.rel='noopener';panel.querySelector('a').after(anchor)}
 notebook(i,panel)
 if(scroll)panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})
}
$('apply').onclick=()=>{
 try{
 let rows=parseTrials($('counts').value,$('outcome').value)
 pool={rows,title:$('outcome').value.trim()+' · Removing '+rows[0].name,index:0};$('edit').close();stop();modelPanel();storyKey=last='';seek(0)
 }catch(e){$('bad').textContent=e.message}
}
$('search').onsubmit=e=>{e.preventDefault();load($('query').value)}
$('quick').onclick=e=>{const id=e.target.closest('button')?.dataset.id;if(id){$('query').value=id;load(id)}}
$('model').onclick=e=>{if(e.target.dataset.trial){$('query').value=trials[e.target.dataset.trial].id;load($('query').value)}}
$('filter').oninput=ledger
$('papers').onclick=e=>{let b=e.target.closest('button');if(b)inspect(+b.dataset.paper,innerWidth<800)}
$('pull').onclick=()=>play(true);$('reset').onclick=()=>{stop();seek(0)}
$('pause').onclick=()=>run?stop():play();$('rail').oninput=e=>{stop();seek(duration*e.target.value/1000)}
$('how').onclick=()=>$('about').showModal()
$('export').onclick=()=>{
 const b=new Blob([JSON.stringify({pageInfo,jiangMarkers:S.id==='26338273'?directProof:undefined,chronology:historyData,projectLinks:S.id&&grantsFor(grants,S.id)?projectOverlap(grants,S,list):undefined,publicationRecord:publicationRecord?.(),source:{...S,items:undefined},scope:S.items?(whole?"study":"images"):undefined,coverage:report,citations:list,model:pool,baseline:pool&&fit(pool.rows),withoutSource:pool&&fit(pool.rows,pool.index),sensitivity:pool&&influence(pool.rows)},null,2)],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=pageInfo?.pages>1?'citation-audit-page-'+pageInfo.page+'.json':'citation-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const address=location.href.split(/[?#]/)[0]
let identifier='',claim='',storyKey='',waiting=false
const isJ=()=>S?.id===jiang.id
const isZ=()=>S?.id===zhao.source.id
const isW=()=>S?.id===weng.source.id
const isYu=()=>S?.id===yu.source.id
const isKeto=()=>S?.id===keto.source.id
const curated=()=>isKeto()||isYu()||isJ()||isZ()||isW()
const withContext=a=>a.hasContext||a.passages?.length
function towerLink(){
 const u=new URL(address)
 u.searchParams.set(/^\d+$/.test(identifier)?'pmid':'doi',identifier)
 if(layoutSeed!==37)u.searchParams.set("layout",layoutSeed)
 if(whole)u.searchParams.set('scope','study')
 if(claim)u.searchParams.set('claim',claim)
 return u
}
function updateLink(){
 if(!identifier)return
 const u=towerLink()
 $('lab').search=u.search
 if(location.protocol.startsWith('http')&&location.search!==u.search){try{history.replaceState(null,'',location.pathname+u.search)}catch{}}
}
function present(){
 const j=curated(),trial=trialIndex(S)>=0
 document.body.dataset.mode=j?'jiang':trial?'trial':'live'
 document.title='Citation Jenga · '+label(S)
 $('legend').innerHTML='<em>■ Source</em>'+(j?'<span class="blue">■ Claim at risk</span>':trial?'<span class="mint">■ Trial data</span>':'<span style="color:#ffc583">■ Passage found</span><span class="blue">■ Your dependency</span>')+(j?'<span>□ Structural glass</span>':'<span>□ Other citations</span>')
 $('loaded').hidden=false
 $('query').value=''
 for(let b of $('quick').children)b.setAttribute('aria-pressed',String(b.dataset.id===S.id))
 const title=j?'A cancer study was retracted. What changes?':trial?'Leave one trial out. Does the result change?':S.title
 const summary=isKeto()?'Soto-Mota et al. · 2025 · See both notices':isYu()?'Yu et al. · 2025 · See all three notices':isW()?'Weng et al. · 2019 · View paper and retraction':isZ()?'Zhao et al. · 2019 · View paper and retraction':j?'Jiang et al. · 2016 · View paper and retraction':trial?label(S)+' · Hypothetical removal':label(S)+' · Source details'
 $('source').innerHTML='<h1>'+(isKeto()?'A plaque study was retracted. <i>What changes?</i>':isYu()?'A kidney study was retracted. <i>What changes?</i>':isW()?'One source out. <i>What stays?</i>':isZ()?'Twelve citations. <i>What changed?</i>':j?'A cancer study was retracted. <i>What changes?</i>':esc(title))+'</h1><details><summary>'+esc(summary)+'</summary><p>'+esc(S.title)+'</p><div class="flex">'+link(S)+(isKeto()?'<a href="https://pubmed.ncbi.nlm.nih.gov/41906601/">Concern</a><a href="https://pubmed.ncbi.nlm.nih.gov/42206798/">Retraction</a>':isYu()?'<a href="https://pubmed.ncbi.nlm.nih.gov/40643964/">Correction</a><a href="https://pubmed.ncbi.nlm.nih.gov/41719072/">Concern</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13441088/">Retraction notice</a>':isW()?'<a href="https://pubmed.ncbi.nlm.nih.gov/42808424/" target="_blank" rel="noreferrer">Retraction notice ↗</a>':isZ()?'<a href="./zhao.html">Check the published counts ↗</a><a href="https://pubmed.ncbi.nlm.nih.gov/38919548/" target="_blank" rel="noreferrer">Retraction notice ↗</a>':j?'<a href="https://pubmed.ncbi.nlm.nih.gov/39438590/" target="_blank" rel="noopener">Retraction notice ↗</a><a href="./jiang.html">Original 17-claim map ↗</a>':'')+'</div></details>'
 $('cases').hidden=!S.items
 $('auditTab').setAttribute('aria-pressed',String(!!S.items))
 if(S.items){
 $('cases').innerHTML='<div class="flex"><select id="pick" aria-label="Image audit">'+audits.map((a,i)=>'<option value="'+a.id+'" '+(a===S?'selected':'')+'>'+(i+1)+'/'+audits.length+' · '+esc(a.topic)+' — '+esc(label(a))+'</option>').join('')+'</select><button id="panels" aria-pressed="'+!whole+'">Images only</button><button id="study" aria-pressed="'+whole+'">Whole study</button></div>'
 $('pick').onchange=e=>load(e.target.value,null,whole)
 $('panels').onclick=()=>load(S.id,null,false)
 $('study').onclick=()=>load(S.id,null,true)
 $('source').querySelector('h1').textContent=S.head
 $('legend').innerHTML='<em>■ '+(whole?'Study':'Images')+'</em>'+(whole?'<span class="blue">■ Loses citation</span>':'<span style="color:#ffc583">■ Cites study alone for this result</span>')+'<span>□ Other citations</span>'
 }
 if(list.some(a=>a.priority))$('legend').innerHTML+='<span style="color:#d7b6fc">■ Full text needed</span>'
 $('scan').hidden=j||!!S.items
 $('matches').setAttribute('aria-pressed','false')
 $('example').replaceChildren()
 $('branch').replaceChildren()
 if(isJ())extension($('branch'),()=>inspect(list.findIndex(p=>p.id==='29268619'),true,true))
}
function showCase(i){
 const a=list[i],cases=list.filter(x=>x.lost),pos=cases.indexOf(a)
 const attal=a.id==='31735560'
 const intro='<div class="row"><small>Claim '+String(pos+1).padStart(2,'0')+' / '+cases.length+'</small><div class="caseArrows"><button id="prev" aria-label="Previous claim">←</button><button id="next" aria-label="Next claim">→</button></div></div>'
 const main=attal?'<h3>One paper. Two different results.</h3><p><strong class="blue">Loses a source</strong> The claim that two drugs together killed more cancer cells in the lab came from Jiang.</p><p><strong>Still stands</strong> The survival comparison came from Attal’s own trial of 307 patients.</p>':'<h3>'+esc(label(a))+'</h3><p>'+esc(a.reason)+'</p>'
 $('example').innerHTML=intro+main+'<div class="flex"><button class="link" id="attal">Check '+esc(label(a))+' evidence</button><button class="link" id="caseLink">Share claim</button></div>'+(isKeto()?'<a href="./batch.html#locations">Investigate reference 35 ↗</a>':isYu()?'<a href="./batch.html#concerns">Compare publication records ↗</a>':isW()?'<button class="link" id="markerProof">See the marker with two sources ↓</button>':isZ()?'<a href="./zhao.html">Check Table 1 · eight comparisons ↗</a>':'<a href="./network.html">Search 18 branches · 4,740 later papers ↗</a>')
 if(isW())$('markerProof').onclick=()=>inspect(list.findIndex(x=>x.id==='39200223'),true,true)
 const step=delta=>inspect(list.indexOf(cases[(pos+delta+cases.length)%cases.length]),false,true)
 for(const [key,dir] of [['prev',-1],['next',1]])$(key).onclick=()=>{step(dir);$(key).focus({preventScroll:true})}
 $('caseLink').onclick=()=>{claim=a.id;updateLink();openShare()}
 $('attal').onclick=()=>inspect(i,true)
}
function explain(removed,gone,n){
 const key=[removed,!!pool,(S.items||curated())?gone:gone===n,n].join('/')
 if(storyKey===key)return
 storyKey=key
 let head,body
 if(S.items){
 head=whole?(removed?(!n?'No sole-source loss verified.':n===1?(gone?'One statement lost its cited source.':'Checking one statement…'):gone+' of '+n+' statements lost their cited source.'):'What if we remove the whole study?'):(removed?'No verified chain reaction from these images.':'Does anything depend on these images alone?')
 body=whole?(removed&&gone?label(list[gone-1])+' · '+list[gone-1].reason:'This is a what-if test. A statement can lose its cited source while the rest of the paper stands.'):removed?S.limit:'Pull the yellow block to set aside '+S.fig+'’s matched images. Other evidence in the study stays in place.'
 }else if(pool){
  const a=fit(pool.rows),b=fit(pool.rows,pool.index),name=pool.rows[pool.index].name
  const change=x=>Math.abs(1-x.rr)<0.0005?'about equal':Math.abs((1-x.rr)*100).toFixed(1)+'% '+(x.rr<1?'lower':'higher')
  head=removed?a.k+' → '+b.k+' trials · Risk ratio '+f(a.rr)+' → '+f(b.rr):'What if we leave out '+name+'?'
  body=removed?(pool.example?'Compared with the control group, the estimated risk of dying from cancer with vitamin D went from '+change(a)+' to '+change(b)+'. This is a what-if test.':'Compared with group B, the estimated risk in group A went from '+change(a)+' to '+change(b)+'. This uses your trial counts.'):'Pull the yellow block to recalculate the result from the other '+(a.k-1)+' trials. This simulates an exclusion.'
 }else if(isKeto()){
  head=!removed?'Eleven records point to KETO-CTA.':gone<n?gone+' of '+n+' claims out.':'Two statements lose their cited source.'
  body=!removed?'Pull the yellow block to check two claims about plaque.':gone===n?'The pooled diet comparison and survey results stand. Three passages still need review.':gone?list[0].reason:'Removing the follow-up study…'
 }else if(isYu()){
  head=!removed?'Eight papers and two notices.':gone<n?gone+' of 2 claims out.':'Two statements lose their cited source.'
  body=!removed?'Pull Yu to see what happens to the claims about kidney protection.':gone===n?'The liver and muscle experiments remain. Two kidney claims lost their source. Four citing passages still need review.':gone?list[0].reason:'Removing the kidney study…'
 }else if(isW()){
  head=!removed?'29 papers cited Weng.':gone<n?gone+' of '+n+' blocks out.':n+' statements lose a cited source.'
  body=!removed?'Pull yellow to see which statements cited only Weng.':gone&&gone<n?label(list[gone-1])+' · '+list[gone-1].reason:gone===n?'One marker stays on the list thanks to a second source. Five papers still need passages.':'Checking the first claim…'
 }else if(isZ()){
  head=!removed?'12 papers cited Zhao.':gone<n?gone+' of '+n+' blocks out.':'Four papers lose a cited source.'
  body=!removed?'Pull yellow to see where a statement relied on Zhao alone.':gone&&gone<n?label(list[gone-1])+' · '+list[gone-1].reason:gone===n?'Four specific uses lost support. Three broader citations remain. Five passages are still unresolved.':'Checking the first claim…'
 }else if(isJ()){
  head=!removed?'175 papers cited this study.':gone<n?(gone===n-1?'One last block.':gone+' of '+n+' claim blocks out.'):n+' claims lost a source.'
  body=!removed?'Pull yellow. Each blue block is a claim. Clear blocks hold up the tower.':gone<n?(gone===n-1?'Watch the gap left by Jiang. The last block sits beside it.':'Each blue block represents a claim that relied on Jiang. The order is illustrative.'):'For '+(list.length-n)+' papers no loss was verified, including '+list.filter(x=>!x.hasContext).length+' without a passage. A lost source doesn’t make a whole paper wrong.'
 }else{
  const reviewed=list.filter(x=>x.reason&&!x.fixed).length
  head=!list.length?'No citing papers loaded':!reviewed?'Dependencies not yet checked':removed?(gone===n?n+' claim'+(n===1?'':'s')+' lost support in your review':'Reviewing your marked claims…'):reviewed+' of '+list.length+' papers reviewed by you'
  body=!list.length?'No conclusions can be drawn from this view.':!reviewed?(removed?'The collapse is illustrative. ':'')+'A citation alone can’t tell us what relied on this study. Check a passage in Evidence below.':'Only statements you marked as dependent count. Unchecked papers are excluded from the count.'
 }
 $('story').classList.toggle('changed',removed);$('story').innerHTML='<b>'+esc(head)+'</b><span>'+esc(body)+'</span>'
}
function openShare(){
 const u=towerLink()
 $('permalink').value=location.protocol==='file:'?u.search:u.href
 $('shareTitle').textContent=label(S)+(claim?' · Claim in '+label(list.find(x=>x.id===claim)):'')+' — '+S.title
 $('feedback').textContent=location.protocol==='file:'?'Local preview. Append this query to the HTML file address to reopen the same view.':''
 $('native').hidden=!navigator.share||location.protocol==='file:'
 $('sharebox').showModal()
}
$('share').onclick=openShare
$('copy').onclick=async()=>{
 const box=$('permalink')
 try{await navigator.clipboard.writeText(box.value);$('feedback').textContent='Copied'}
 catch{box.focus();box.select();$('feedback').textContent='Select Copy to save the link.'}
}
$('native').onclick=async()=>{try{await navigator.share({title:'Citation Jenga',url:$('permalink').value})}catch(e){if(e.name!=='AbortError')$('feedback').textContent='Use Copy link instead.'}}
$('numbers').onclick=e=>{const b=e.target.closest('[data-jump]');if(b)inspect(+b.dataset.jump,true)}
function begin(){
 const p=new URLSearchParams(location.search),v=p.get('pmid')||p.get('doi')||'26338273'
 $('query').value=v
 load(v,p.get('claim'),p.get('scope')==='study')
}
ready.then(begin)

