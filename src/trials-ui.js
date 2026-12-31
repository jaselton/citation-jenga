import cancer from '../cases/flow.json'
import {trialID,fetchTrial,trialLinks} from './trials.js'
import {awardSummary} from './awards.js'
import records from '../cases/trials.json'
import awards from '../cases/awards.json'
const $=id=>document.getElementById(id)
function add(root,tag,text){
 const el=document.createElement(tag);el.textContent=text;root.append(el);return el
}
function link(root,title,url){
 const a=add(root,'a',title+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer'
}
function download(data,name){
 if(!data)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function more(root,title){
 const d=add(root,'details','');add(d,'summary',title);return d
}
const pretty=s=>s.toLowerCase().replaceAll('_',' ')
function displayFlow(el,s){
 if(!s.flow)return
 const root=more(el,'Participant flow · check counts')
 if(s.flow.error){add(root,'p',s.flow.error);return}
 add(root,'p','Each line uses a single reporting period. Check the registry notes before interpreting a difference. People can appear in more than one period.')
 for(const note of [s.flow.recruitment,s.flow.assignment])if(note)add(root,'p',note)
 for(const p of s.flow.periods){
  add(root,'h3',p.title||'Period')
  if(p.unknown){add(root,'p','An entry has an unknown group ID. Reconciliation withheld.');continue}
  for(const g of p.counts){
   add(root,'strong',g.name)
   add(root,'p',g.cells.map(c=>c.name+' '+(c.count??'unknown')).join(' · ')||'No flow counts')
   for(const c of g.cells)if(c.comment)add(root,'p',c.name+' · '+c.comment)
   add(root,'p',g.gap===null?'Insufficient counts to reconcile.':g.gap===0?'Started matches completed plus not completed.':'Started minus both end counts · '+g.gap)
   if(g.reasons.length){
    const detail=more(root,g.reasonGap===null?'Reasons · incomplete counts':g.reasonGap===0?'Reasons sum to '+g.unfinished:'Not completed minus reason counts · '+g.reasonGap)
    for(const reason of g.reasons)add(detail,'p',reason.name+' · '+(reason.count??'unknown'))
   }
  }
 }
 link(root,'Open registry results','https://clinicaltrials.gov/study/'+s.id+'?tab=results')
}
function card(s){
 const el=add($('records'),'article','')
 link(el,s.id,'https://clinicaltrials.gov/study/'+s.id)
 add(el,'h3',s.sponsor||s.title)
 add(el,'p',s.title)
 const dl=add(el,'dl','')
 function field(k,v){add(dl,'dt',k);add(dl,'dd',v||'Not listed')}
 field('Enrollment',s.enrollment===null?'Unknown':s.enrollment+' · '+pretty(s.enrollmentType))
 field('Interventions',s.interventions.join(' · '))
 field('Design',s.design.map(pretty).join(' · '))
 field('Registry status',pretty(s.status)+(s.lastKnown?' · Last known '+pretty(s.lastKnown):'')+(s.verified?' · Verified '+s.verified:''))
 field('Registry results',s.hasResults===null?'Unknown':s.hasResults?'Posted':'No results posted in this record')
 const dates=more(el,'Dates and collaborators')
 for(const r of s.dates)add(dates,'p',r.label+' · '+r.date+(r.type==='ESTIMATED'?' (estimated)':''))
 if(s.collaborators.length)add(dates,'p','Collaborators · '+s.collaborators.join(', '))
 const plan=more(el,'Current registry outcomes · '+s.outcomes.length)
 add(plan,'p','Check the version history for the original plan. Wording and priority may have changed.')
 for(const row of s.outcomes){add(plan,'small',row.tier);add(plan,'p',row.title+' · '+row.time)}
 displayFlow(el,s)
 if(s.results.length){
  const results=more(el,'Reported denominators · '+s.results.length+' outcomes')
  add(results,'p','Counts may cover subsets or the same participants at several visits. Avoid adding them together.')
  for(const r of s.results){
   add(results,'small',r.tier+(r.status?' · '+pretty(r.status):''))
   if(r.population)add(results,'p',r.population)
   add(results,'p',r.title)
   for(const c of r.counts)add(results,'p',c.label+' · '+c.value+' '+c.units)
   if(!r.counts.length)add(results,'p','No overall denominator in this field.')
  }
 }
 link(el,'Search PubMed by trial ID','https://pubmed.ncbi.nlm.nih.gov/?term='+s.id)
}
let ctrl,record,grant,upload=0
function clear(){
 ctrl?.abort();ctrl=null;record=null
 $('enrollment').hidden=true
 $('content').hidden=$('example').hidden=$('report').hidden=true
 $('status').textContent=''
}
const decisions={
 '40368603':'The discussion lists four trial IDs while explaining related work. The study investigates brain tissue and does not report these trials’ participant outcomes.',
 '34670118':'The discussion mentions both trials as recently initiated. This article does not report outcomes from either trial.'
}
function show(studies,demo=false){
 const references=trialLinks(studies)
 record={source:'ClinicalTrials.gov v2',studies,references,scope:'Current registry snapshot. Publication links alone do not demonstrate outcome reporting.'}
 $('status').textContent=(demo||studies===cancer?'Saved example':'Registry lookup')+' · '+studies[0].checked
 $('records').replaceChildren();$('refs').replaceChildren()
 $('mentions').hidden=$('example').hidden=$('report').hidden=!demo
 studies.forEach(card)
 if(demo)record.review={decisions,trialReport:{pmid:'40104524',id:'NCT04552795'}}
 for(const ref of references){
  const article=add($('refs'),'article','')
  if(ref.shared)add(article,'small','Shared citation ')
  link(article,'PMID '+ref.pmid,'https://pubmed.ncbi.nlm.nih.gov/'+ref.pmid+'/')
  add(article,'p',ref.rows.map(r=>r.id+' · '+r.type).join(' / '))
  if(demo&&decisions[ref.pmid])add(article,'p',decisions[ref.pmid])
 }
 if(!references.length)add($('refs'),'p','No references with a PubMed ID returned.')
 $('content').hidden=false
}
$('demo').onclick=()=>{
 clear();$('one').value=records[0].id;$('two').value=records[1].id;show(records,true)
}
$('one').oninput=$('two').oninput=clear
$('export').onclick=()=>download(record,'trial-links')
$('fetch').onclick=async()=>{
 clear()
 const request=ctrl=new AbortController()
 const timeout=setTimeout(()=>request.abort(),22000)
 try{
  const ids=[trialID($('one').value)]
  if($('two').value.trim())ids.push(trialID($('two').value))
  if(ids[0]===ids[1])throw Error('Use two distinct IDs or clear the second field.')
  $('status').textContent='Checking the registry…'
  const rows=await Promise.all(ids.map(id=>fetchTrial(id,request.signal)))
  if(ctrl===request)show(rows)
 }catch(e){
  if(ctrl===request){
   $('status').textContent=request.signal.aborted?'Request timed out.':e.message
   request.abort()
  }
 }finally{clearTimeout(timeout)}
}
const usd=n=>n===null?'Unresolved':n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
function showGrant(data,demo=false){
 const root=$('awards')
 root.replaceChildren()
 const g=awardSummary(data)
 grant={...g,origin:demo?'NIH RePORTER saved example':'Local JSON',checked:demo?awards.checked:null}
 $('grantNote').hidden=!demo
 add(root,'small',grant.origin+(demo?' · '+awards.checked:''))
 add(root,'h2',g.total===null?'Total withheld':usd(g.total)+' in parent awards')
 add(root,'p',g.rows+' records · '+g.families.length+' project-year groups · '+g.unresolved+' unresolved')
 if(g.unresolved)add(root,'p','Check missing or multiple parents and unavailable amounts before totaling these awards.')
 add(root,'p',g.warning)
 for(const f of g.families){
  const el=more(root,f.year+' · '+f.project+' · '+usd(f.parent))
  add(el,'p','Core '+f.core+' · '+f.parents.length+' parent rows · '+f.children.length+' subprojects')
  if(f.children.length)add(el,'p','Component subtotal · '+usd(f.components)+(f.equal?' · Matches the parent amount. Count once.':' · Kept separate. Check reporting scope.'))
  for(const item of [...f.parents,...f.children]){
   const row=add(el,'p','')
   link(row,(item.sub===null?'Parent':'Subproject '+item.sub)+' · '+item.id,'https://reporter.nih.gov/project-details/'+item.id)
   row.append(' · '+usd(item.amount))
  }
 }
 $('saveGrant').hidden=false
}
$('awardFile').onchange=async()=>{
 const current=++upload
 const file=$('awardFile').files[0]
 grant=null;$('saveGrant').hidden=$('grantNote').hidden=true;$('awards').replaceChildren()
 if(!file)return
 try{
  if(file.size>10000000)throw Error('Use a RePORTER JSON file under 10 MB.')
  const data=JSON.parse(await file.text())
  if(upload===current)showGrant(data)
 }catch(e){if(upload===current)$('awards').textContent=e instanceof SyntaxError?'Check the JSON format.':e.message}
}
$('saveGrant').onclick=()=>download(grant,'award-check')
$('original').onclick=()=>{upload++;$('awardFile').value='';showGrant(awards,true)}
$('demo').click();$('original').click()

import {mentions} from './mentions.js'
mentions({$,add,link,more,download})
for(const [n,label]of [[224,'Enrollment entries'],[223,'Starts including the run-in'],[207,'Randomized comparison · 104 + 103'],[201,'Treated participants in randomized groups'],[196,'Primary response analysis · 99 + 97']]){
 const item=add($('stages'),'div','')
 add(item,'strong',n).className='big'
 add(item,'p',label)
}
$('cancer').onclick=()=>{
 clear();$('one').value=cancer[0].id;$('two').value=cancer[1].id
 show(cancer);$('enrollment').hidden=false
}
function openEnrollment(){
 if(location.hash==='#enrollment'){$('cancer').click();$('enrollment').scrollIntoView()}
}
window.addEventListener('hashchange',openEnrollment)
openEnrollment()
import {response} from './response.js'
const rawReport=$('rawReport'),arms=['A','B']
function clearResponse(){
 rawReport.replaceChildren();$('rawSave').hidden=true;$('rawSave').onclick=null
}
const fields=arms.map(arm=>{
 const item=add($('rawInputs'),'div','')
 add(item,'h3','Group '+arm)
 return ['Responses','Evaluated','Assigned'].map(name=>{
  const input=add(add(item,'label',name),'input','')
  input.setAttribute('aria-label',arm+' '+name);input.inputMode='numeric';input.maxLength=8
  input.oninput=clearResponse;return input
 })
})
const exampleValues=[[42,99,104],[31,97,103]]
function checkResponse(){
 clearResponse()
 const points=x=>(100*x).toFixed(2)
 try{
  const values=fields.map(row=>row.map(input=>/^\d+$/.test(input.value.trim())?Number(input.value):NaN))
  const v=response(...values.map(([hit,evaluable,assigned])=>({hit,evaluable,assigned})))
  const example=JSON.stringify(values)===JSON.stringify(exampleValues)
  add(rawReport,'small',example?'GRIFFIN values · A D-RVd · B RVd':'Custom comparison')
  add(rawReport,'h3','Evaluated gap · '+points(v.observed)+' percentage points')
  add(rawReport,'p','Outside the analysis · '+v.outsideA+' in A and '+v.outsideB+' in B. Counting no additional responses gives '+points(v.none)+' points.')
  add(rawReport,'strong','Possible gap · '+points(v.low)+' to '+points(v.high)+' points')
  add(rawReport,'p',v.low>0?'A remains higher throughout the range.':v.high<0?'B remains higher throughout the range.':v.low===0&&v.high===0?'The rates are equal.':v.low===0||v.high===0?'An equal rate is possible.':'The direction can reverse.')
  $('rawSave').hidden=false
  $('rawSave').onclick=()=>download({source:example?'GRIFFIN · PMID 32325490 · D-RVd vs RVd':null,method:'Unadjusted A minus B in proportions. Assign all extra responses to B for low and A for high. No sampling interval or stratification.',...v},'response-range')
 }catch(e){add(rawReport,'p',e.message)}
}
$('rawDemo').onclick=()=>{
 fields.forEach((row,i)=>row.forEach((el,j)=>el.value=exampleValues[i][j]));checkResponse()
}
$('rawRun').onclick=checkResponse
$('rawDemo').click()
