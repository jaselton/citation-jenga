import {resolveLocation} from './locators.js'
import concerns from '../cases/concerns.json'
const additions=concerns.rows.filter(r=>!r[7])
const medRows=new Map(concerns.rows.map(r=>[r[7]||r[0],r]))
const descriptions={both:'PubMed and Europe PMC both link the two records in both directions.',pubmed:'PubMed links these records in both directions.',editorial:'The editorial notice identifies this paper by citation. No two-way PubMed link was available.'}
const followIndex=new Map()
for(const r of concerns.rows)for(const [type,id,doi] of concerns.followups[r[5]]||[]){
 const parent=type==='Correction linked to update'?concerns.followups[r[5]].find(x=>x[0]==='Updated notice'):null
 if(!followIndex.has(id))followIndex.set(id,{type,id,doi,notice:parent?.[1]||r[5],noticeDoi:parent?.[2]||r[6]})
}
const many=new Map()
for(const r of concerns.rows)many.set(r[5],(many.get(r[5])||0)+1)
import readings from '../cases/notice-readings.json'
import {extras,groups,groupedInfo} from './grouped.js'
import {checkPair,summarizePairs} from './pair-index.js'
import supplement from '../cases/supplement.json'
import review70 from '../cases/review70.json'
import {bibliography,pasted,compare} from './batch.js'
import counts from '../cases/notice-counts.json'
const $=id=>document.getElementById(id)
import {warnings} from './notice-warnings.js'
const labels={original:'Original paper',notice:'Notice only',conflict:'Identifiers disagree',mixed:'Both roles',unmatched:'No match in snapshot'}
function add(p,tag,text){const n=document.createElement(tag);n.textContent=text;p.append(n);return n}
function link(p,text,href){
 const a=add(p,'a',text+' ↗');a.href=href;a.target='_blank';a.rel='noreferrer'
}
function ids(parent,id,doi){
 if(id)link(parent,'PMID '+id,'https://pubmed.ncbi.nlm.nih.gov/'+id+'/')
 if(doi)link(parent,doi,'https://doi.org/'+doi)
}
let ready,revision=0,review,limit=16
async function read(){
 if(!window.DecompressionStream)throw Error('This browser needs gzip decompression support. Open in a recent browser.')
 const bytes=Uint8Array.from(atob(PACKED),c=>c.charCodeAt(0))
 const doc=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 if(doc.sha256!==concerns.registry||doc.sha256!==counts.sha256||doc.rows.length!==counts.records)throw Error('Snapshot versions differ.')
 return doc.rows
}
function clear(){
 revision++;review=null;$('keys').replaceChildren();$('markerList').replaceChildren();$('output').hidden=true;$('results').replaceChildren();$('message').textContent='';$('group').value='hits';limit=16
}
function draw(){
 const group=$('group').value
 const selected=review.records.filter(x=>group==='all'||(group==='hits'?x.hits.length:group==='pair'?x.pair.state==='different':group==='unverified'?['outside sample','no indexed DOI'].includes(x.pair.state):x.status===group))
 $('count').textContent=selected.length+' references in this view'
 $('more').hidden=selected.length<=limit;$('results').replaceChildren()
 for(const row of selected.slice(0,limit)){
  const card=add($('results'),'article','')
  add(card,'small',row.label+' · '+labels[row.status])
  add(card,'h3',[row.id&&'PMID '+row.id,row.doi].filter(Boolean).join(' / '))
  if(row.location){
    const area=add(card,'section','')
    add(area,'strong',row.location.distinct+' records in one citation · '+row.location.journal)
    for(const [field,label]of [['doi','DOI'],['article','Article number'],['pmid','PMID']]){
     const record=row.location[field]
     if(record)ids(add(area,'p',label+' → '+record.label+' '+record.number+' · '),record.id,record.doi)
    }
    add(area,'p','Check the printed citation against the XML. Indexing may add identifiers.')
  }
  if(row.pair.state==='different'){
    const note=add(card,'section','')
    add(note,'strong','The PMID lists a different DOI')
    ids(note,row.id,row.pair.expected)
    if(row.pair.review)add(note,'p','Previous comparison · '+row.pair.review+'.')
    if(row.pair.other)ids(note,row.pair.other,null)
    add(note,'p','Check versions and corrections before deciding which reference was intended.')
  }else add(card,'p','MED comparison · '+row.pair.state)
  const shown=new Set()
  for(const hit of row.hits){
   if(hit.group&&hit.role==='notice'&&hit.evidence!=='conflict'){
     if(shown.has(hit.noticeId))continue
     shown.add(hit.noticeId)
     const area=add(card,'section','')
     add(area,'strong','One notice covers '+hit.group.count+' papers')
     add(area,'p',hit.group.scope)
     link(area,'Read the notice',hit.group.publisher)
     const detail=add(area,'details','')
     add(detail,'summary','See original papers')
     for(const p of groups.find(g=>g.notice===hit.noticeId).papers)ids(add(detail,'p',''),p.id,p.doi)
     continue
   }
   const area=add(card,'section','')
   add(area,'strong',hit.role+' · '+(hit.evidence==='both'?'both IDs':hit.evidence))
   add(area,'p',(/^[0-9]+$/.test(hit.key)?'Retraction Watch row '+hit.key:hit.key)+' · '+hit.kind+' · '+(hit.date||'online date unverified'))
   if(hit.noticeChain){
    add(area,'p','This record updates another notice. Review the earlier notice before tracing the paper.')
    for(const [label,id,doi]of hit.followups)ids(add(area,'p',label+' · '),id,doi)
   }
   if(hit.med){
    add(area,'p',descriptions[hit.med.basis]+' PubMed '+hit.med.dateType+' date · '+hit.med.date+(hit.med.alsoInSnapshot?' · Also in Retraction Watch':''))
    for(const [label,id,doi]of hit.med.followups)ids(add(area,'p',label+' · '),id,doi)
    if(hit.med.linkedPapers>1)add(area,'p',hit.med.linkedPapers+' papers linked for this notice. Check the entry for this paper and the exact type of update.')
    if(hit.kind==='Expression of concern')add(area,'p',row.hits.some(x=>x.kind==='Retraction'&&x.originalId===hit.originalId)?'A retraction is also listed for this paper.':'A concern flags a question. Check separately for a retraction or resolution.')
   }
   if(hit.key.startsWith('Publisher/'))link(area,'Publisher status','https://www.benthamscience.com/article/116512')
   if(hit.key.startsWith('MED/'))add(area,'p','Additional match. The MED records link the paper and the notice in both directions.')
   if(hit.reading){
     add(area,'p','Notice summary · '+hit.reading.note)
     link(area,'Read the full notice','https://pmc.ncbi.nlm.nih.gov/articles/'+hit.reading.pmc+'/')
     if(hit.noticeId==='42808424')link(area,'Inspect 29 citations','./index.html?pmid=30580676')
     if(hit.noticeId==='42720012')link(area,'Check correlations','./lab.html#pearson')
   }
   if(hit.group){
     add(area,'p','Shared notice · '+hit.group.count+' papers. '+hit.group.scope)
     link(area,hit.group.entry?'Read entry '+hit.group.entry:'Read the notice',hit.group.publisher)
   }
   if(hit.warning){
    add(area,'p',hit.warning[0])
    link(area,'Review linked record','https://pubmed.ncbi.nlm.nih.gov/'+hit.warning[1]+'/')
   }
   ids(add(area,'p',hit.noticeChain?'Earlier notice · ':'Paper · '),hit.originalId,hit.originalDoi)
   if(hit.noticeId||hit.noticeDoi)ids(add(area,'p','Update · '),hit.noticeId,hit.noticeDoi)
  }
 }
}
async function run(file,example,located=false){
 clear()
 const token=revision
 $('message').textContent='Reading on this device…'
 try{
  if(file?.size>16*1024*1024)throw Error('Choose XML under 16 MB.')
  const input=located?{rows:[{id:'42206798',doi:'10.1016/j.jacadv.2025.101686',label:'Reference 35',articleNumber:'102607'}],skipped:[]}:example?{rows:review70,skipped:[]}:file?bibliography(await file.text()):pasted($('ids').value)
  if(token!==revision)return
  if(!input.rows.length)throw Error('No usable identifiers. Skipped '+input.skipped.length+' entries.')
  const list=await (ready??=read())
  if(token!==revision)return
  const use=$('useConcerns').checked
  const sources=$('supplement').checked?list.concat(supplement,extras):list
  const records=compare(input.rows,use?sources.concat(additions):sources)
  if(use)for(const row of records){
   const location=resolveLocation(row)
   if(location){row.location=location;row.status='conflict'}
   for(const h of row.hits){
    const r=medRows.get(h.key)
    if(r)h.med={date:r[2],dateType:r[9],basis:r[8],linkedPapers:many.get(h.noticeId),alsoInSnapshot:!!r[7],followups:concerns.followups[h.noticeId]||[]}
   }
   for(const f of followIndex.values())if(row.id===f.id||(f.doi&&row.doi===f.doi)){
    const conflict=(row.id&&row.id!==f.id)||(row.doi&&row.doi!==f.doi)
    row.hits.push({key:'PubMed/'+f.id,kind:f.type,role:'notice',evidence:conflict?'conflict':row.id&&row.doi?'both':row.id?'PMID':'DOI',originalId:f.notice,originalDoi:f.noticeDoi,noticeId:f.id,noticeDoi:f.doi,noticeChain:true,date:undefined,followups:concerns.followups[f.id]||[]})
    if(conflict||row.status==='conflict')row.status='conflict'
    else row.status=row.hits.some(h=>h.role==='original')?'mixed':'notice'
   }
   row.hits.sort((a,b)=>a.med&&b.med&&a.med.dateType==='electronic'&&b.med.dateType==='electronic'?a.med.date.localeCompare(b.med.date):0)
  }
  for(const r of records)for(const h of r.hits){h.warning=warnings[h.key];h.group=groupedInfo(h);if(h.key.startsWith("MED/"))h.reading=readings[h.noticeId]}
  for(const row of records)row.pair=checkPair(row)
  const pairs=summarizePairs(records)
  $('pairSummary').textContent='MED comparison · '+pairs.agree+' agree · '+pairs.different+' differ · '+pairs['outside sample']+' outside the sample · '+pairs['no indexed DOI']+' without an indexed DOI · '+pairs['one ID']+' with only one identifier.'
  const matched=records.filter(r=>r.hits.length).length
  const repeats=repeatedKeys(records)
  showRepeats($('keys'),records,repeats)
  if(input.trials){
   const {flags,same,group,multiple,noTitleMatch}=input.trials
   const section=add($('markerList'),'details','')
   section.id='trialResults'
   section.open=flags.length>0
   add(section,'summary',flags.length+' trial name differences · '+same+' matching names')
   add(section,'p',group+' grouped or unclear markers · '+multiple+' mixed trial contexts · '+noTitleMatch+' titles without a recognized name. Inspect the sentence before drawing conclusions.')
   for(const f of flags.slice(0,20))add(section,'p','Marker '+f.marker+' · '+f.trial+' in prose → '+f.titleTrials.join(', ')+' in reference '+f.label+' ('+f.anchor+')')
   if(flags.length>20)add(section,'p','See download for all results.')
  }
  if(input.markers){
   const {checked,unparsed,ambiguous,flags}=input.markers
   const section=add($('markerList'),'details','')
   section.open=flags.length>0
   add(section,'summary',flags.length+' citation markers to inspect · '+checked+' comparable')
   add(section,'p',unparsed+' unparsed · '+ambiguous+' without unique destinations. Checks explicit numbers within a single marker. A combined link may lead only to the first entry by design. Separate range endpoints do not encode each interior paper.')
   for(const f of flags.slice(0,20)){
    add(section,'p','Shows '+f.visible.join(', ')+' → links to '+f.targets.join(', ')+(f.anchor?' · '+f.anchor:''))
   }
   if(flags.length>20)add(section,'p','See export for all markers.')
  }
  review={located,concerns:use?{query:concerns.query,source:'Europe PMC MED, PubMed and editorial notices',methods:descriptions,records:concerns.records}:null,trialNames:input.trials,markers:input.markers,repeats,pairs,pairSource:'Europe PMC MED lite, 20,092 selected PMIDs, December 2026',source:'Retraction Watch via Crossref',supplement:$('supplement').checked?'117 MED pairs and one publisher status':'off',retrieved:'2026-12-31',sha256:counts.sha256,skipped:input.skipped,records}
  $('message').textContent=matched+' of '+records.length+' checked references have a match. '+input.skipped.length+' skipped. Matches require review.'
  $('output').hidden=false
  if(!matched)$('group').value=pairs.different?'pair':'all'
  draw()
 }catch(e){if(token===revision)$('message').textContent=e.message}
}
$('group').onchange=()=>{limit=16;draw()}
$('more').onclick=()=>{limit+=24;draw()}
$('supplement').onchange=()=>{if(review)run($('xml').files[0],!$('xml').files[0]&&!$('ids').value.trim(),review.located);else clear()}
$('useConcerns').onchange=$('supplement').onchange
$('locationDemo').onclick=()=>{
 $('xml').value='';$('ids').value='42206798 10.1016/j.jacadv.2025.101686'
 $('useConcerns').checked=true;run(null,false,true)
}
$('concernDemo').onclick=()=>{
 $('ids').value='22406547 10.1038/nn.3070\n42988908\n40019790'
 $('useConcerns').checked=true;$('group').value='all';$('go').click()
}
$('concernFollow').onclick=()=>{
 $('ids').value='31130693\n26072100\n43051516'
 $('useConcerns').checked=true;$('go').click()
}
$('go').onclick=()=>{$('xml').value='';run()}
$('ids').oninput=()=>{$('xml').value='';clear()}
$('clear').onclick=()=>{clear();$('xml').value='';$('ids').value=''}
$('xml').onchange=()=>{const f=$('xml').files[0];if(f){$('ids').value='';run(f)}}
$('review70').onclick=()=>{$('xml').value='';$('ids').value='';run(null,true)}
$('gap').onclick=()=>{$('ids').value='28276427\n33531648\n32686982\n29324315\n34238170';$('supplement').checked=true;$('go').click()}
$('example').onclick=()=>{
 $('ids').value=['26338273 10.1038/leu.2015.240','39438590','30683853 10.1038/s41419-019-1300-3','29282102','29422112','10.1089/cbr.2017.2386'].join('\n')
 $('go').click()
}
$('download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(review,null,2)],{type:'application/json'}))
 a.download='bibliography-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}

$('pairDemo').onclick=()=>{
 $('ids').value='10339498 10.1182/blood.v93.11.3893\n18231859 10.1007/s10620-007-0153-2\n18231859 10.1007/s10620-007-0135-4'
 $('go').click()
}

$('groupDemo').onclick=()=>{
 $('ids').value='41059755\n31486498\n28338172\n39601276'
 $('supplement').checked=true;$('go').click()
}

$('readNotices').onclick=()=>{
 $('ids').value='40044638\n38979483\n42720012\n42808424\n42987278'
 $('supplement').checked=true;$('go').click()
}

import {repeatedKeys} from './batch.js'
import tare from '../cases/tare.json'
function showRepeats(box,rows,groups){
 box.replaceChildren()
 if(!groups.length)return
 const panel=add(box,'details','')
 panel.open=true
 add(panel,'summary',groups.length+' repeated keys · inspect entries')
 add(panel,'p','One paper can repeat both a PubMed ID and a DOI. Titles ignore punctuation, case, accents and common Greek spellings. Different versions or spelling changes can look similar. No entries were merged.')
 const cards=add(panel,'div','')
 let shown=0
 const more=add(panel,'button','Show more repeated keys')
 function next(){
  for(const g of groups.slice(shown,shown+10)){
   const c=add(cards,'article','')
   add(c,'small',g.status+' · '+(g.field==='title'?'matching title':g.key))
   for(const i of g.positions.slice(0,10)){
    const row=rows[i]
    add(c,'p',row.label+' · '+(row.title||'Title unavailable'))
    ids(add(c,'p',''),row.id,row.doi)
   }
   if(box.id==='keys'&&g.positions.length===2){
    const f=knownPair(g.positions.map(i=>rows[i]))
    if(f){
     link(c,'Same identifiers in PMID '+f.pmid,pub(f.pmid))
     add(c,'small','In that paper · '+f.category)
     showFinding(c,f)
    }
   }
   if(g.positions.length>10)add(c,'p',(g.positions.length-10)+' more entries in the export.')
  }
  shown+=10;more.hidden=shown>=groups.length
 }
 more.onclick=next
 next()
}
showRepeats($('exampleKeys'),tare,repeatedKeys(tare))
function loadDestinations(){
 $('destinations').replaceChildren()
 for(const r of tare){
  if($('auditFilter').value&&r.audit!==$('auditFilter').value)continue
  const box=add($('destinations'),'article','')
  add(box,'small',r.label+' · '+r.audit)
  add(box,'h3',r.title)
  link(box,r.doi,'https://doi.org/'+r.doi)
  add(box,'p',r.destination?'Crossref · '+r.destination:'No record returned by Crossref or the DOI Handle API on this check.')
  if(r.medTitle){
   link(box,'PMID '+r.id,'https://pubmed.ncbi.nlm.nih.gov/'+r.id+'/')
   add(box,'p','MED · '+r.medTitle)
   if(r.medDOI.toLowerCase()!==r.doi){
    add(box,'strong','The MED record lists another DOI. ')
    link(box,r.medDOI,'https://doi.org/'+r.medDOI)
   }
  }
 }
}
$('auditFilter').onchange=loadDestinations
loadDestinations()
if(location.hash==='#tare')$('tare').open=true

import findings from '../cases/repeats.json'
const pub=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const badge=x=>x.id+'|'+x.doi
function knownPair(rows){
 if(rows.length!==2)return
 return findings.find(f=>f.pair.map(badge).sort().join(';')===rows.map(badge).sort().join(';'))
}
function showFinding(node,f){
 add(node,'p',f.note)
 if(f.category==='Versions')link(node,'Preprint record',pub('37961297'))
 if(f.category==='Journal in title field')link(node,'Retraction notice',pub('42813579'))
 if(f.pmid==='35251966')link(node,'Printed DOI · pages 14–15','https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2022.781903/pdf#page=14')
}
const cases=$('examplePair')
for(const f of findings)cases.add(new Option(f.category+' · '+f.pair.map(x=>x.label).join(' / '),f.pmid+'-'+f.pair[0].label))
cases.onchange=()=>{
 const f=findings[cases.selectedIndex]
 const box=$('pairDetail')
 box.replaceChildren()
 for(const r of f.pair){
  const line=add(box,'article','')
  link(line,'Reference '+r.label,'https://pmc.ncbi.nlm.nih.gov/articles/'+f.pmc+'/#'+encodeURIComponent(r.ref))
  add(line,'p',r.title||'No structured title')
  ids(add(line,'p',''),r.id,r.doi)
 }
 showFinding(box,f)
}
cases.selectedIndex=1
cases.onchange()
if(location.hash==='#duplicates')$('duplicates').open=true

import examples from '../cases/named-trials.json'
import {trials as trialVocabulary} from './named-trials.js'
$('trialVocabulary').textContent='Recognized names · '+trialVocabulary.join(', ')
const trialCases=examples.slice().sort((a,b)=>Number(a.other)-Number(b.other))
for(const [i,r]of trialCases.entries())add($('trialExample'),'option',r.author+' · '+r.trial+' · Ref '+r.label+(r.other?' · Change of subject':'')).value=i
function trialExample(){
 const r=trialCases[$('trialExample').selectedIndex]
 const pane=$('trialCard')
 pane.replaceChildren()
 const card=add(pane,'article','')
 add(card,'small',r.other?'Change of subject · set aside':'Different trial named · check attribution')
 const heads=add(card,'div','');heads.className='names'
 for(const [label,name]of [['Sentence · p. '+r.page,r.trial],['Reference '+r.label+' · p. '+r.bibliography,r.titleTrials.join(', ')]]){
   const side=add(heads,'div','')
   add(side,'small',label);add(side,'strong',name)
 }
 add(card,'p',r.note)
 if(r.pmid==='40517540'){
   add(card,'p','Table 1 reports median follow-up of 69.7 months. The IMROZ primary report gives 59.7 months. A later cutoff could change follow-up, but the linked citation does not document one.')
   link(card,'Primary IMROZ report','https://doi.org/10.1056/NEJMoa2400712')
 }
 if(r.pmid==='41673503'){
   const action=add(card,'button','Compare the two IKEMA tables →')
   action.onclick=()=>{$('ikema').open=true;$('ikema').scrollIntoView()}
 }
 const base='https://pmc.ncbi.nlm.nih.gov/articles/'+r.pmc+'/'
 link(card,'Sentence PDF',base+'pdf/#page='+r.page)
 link(card,'References PDF',base+'pdf/#page='+r.bibliography)
 link(card,'Entry '+r.label,base+'#'+r.anchor)
 if(r.doi)link(card,'Cited work','https://doi.org/'+r.doi)
 const info=add(card,'details','')
 add(info,'summary','File fingerprint')
 add(info,'p','PMID '+r.pmid+' · PDF SHA-256 '+r.pdfHash)
}
$('trialExample').onchange=trialExample
trialExample()
if(location.hash==='#named'){$('named').open=true;$('named').scrollIntoView()}

import ikema from '../cases/ikema.json'
for(const [i,r]of ikema.rows.entries())add($('outcome'),'option',r.label).value=i
function measures(){
 const r=ikema.rows[$('outcome').selectedIndex]
 $('measures').replaceChildren()
 for(const [i,arm] of ikema.arms.entries()){
  const n=ikema.n[i],a=add($('measures'),'article','')
  add(a,'h3',arm+' · '+n+' patients')
  for(const [name,num]of [['S7 · Laboratory findings',r.lab[i][0]+r.lab[i][1]],['S8 · Adverse events',r.events[i]]]){
   const pct=100*num/n
   add(a,'div',name+' · '+num+' / '+n+' ('+pct.toFixed(1)+'%)')
   const rail=add(a,'div','');rail.className='rail';rail.setAttribute('aria-hidden','true')
   add(rail,'i','').style.width=pct+'%'
  }
 }
}
$('outcome').onchange=measures
measures()
for(const n of [7,8])link($('supplementLinks'),'Supplement S'+n,ikema.supplement+'#page='+n)
const hashInfo=add($('supplementLinks'),'details','')
add(hashInfo,'summary','How these numbers were calculated')
add(hashInfo,'p','Divide each count by the number in the safety group. The S7 numerator adds the grade 3 and grade 4 columns. S8 gives grade 3 or higher directly. Each bar spans 0 to 100%.')
add(hashInfo,'p','Supplement SHA-256 '+ikema.sha256)
if(location.hash==='#ikema'){$('ikema').open=true;$('ikema').scrollIntoView()}
for(const key of ['locations','concerns'])if(location.hash==='#'+key){
 $(key).open=true
 $(key).scrollIntoView()
}
