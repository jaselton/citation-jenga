import {warnings} from './notice-warnings.js'
import {checkOffsets} from './offsets.js'
import {compareTable} from './reconcile.js'
import scopes from './scope.json'
import {article,intake} from './intake.js'
import {parse,resolve,citations,contexts,openPapers} from './live.js'
import {matchRecord,describe,refresh} from './notices.js'
import {fetchWork,digestUpdates} from './crossref.js'
import {compare,repeatedKeys} from './batch.js'
import {checkPair} from './pair-index.js'
import {resolveLocation} from './locators.js'
import {projectOverlap} from './grants.js'
import {prose} from './prose.js'
import {sheet} from './screen.js'
import {D,influence} from './stats.js'
import registry from '../cases/concerns.json'
import grants from './grants.json'
import saved from './notices.json'
import data from './data.json'
import yu from './yu-case.json'
import weng from './weng-case.json'
import keto from './keto-case.json'
import zhao from './zhao-case.json'
import audits from './audit.json'
import liu from './liu.json'
const jiang={source:{id:'26338273',doi:'10.1038/leu.2015.240',name:'Jiang',year:2016,title:'SAR650984 directly induces multiple myeloma cell death via lysosomal-associated and apoptotic pathways, which is further enhanced by pomalidomide.'},records:data.jiang}
const cases=[jiang,yu,keto,zhao,weng,...[...audits,liu].map(source=>({source,records:source.items}))]
const key=x=>x?.toLowerCase?.()||''
const same=(r,p)=>(r.id&&r.id===p.id||r.doi&&key(r.doi)===key(p.doi))&&(!r.id||!p.id||r.id===p.id)&&(!r.doi||!p.doi||key(r.doi)===key(p.doi))
const pooled=[...data.trials.map((r,i)=>({...r,name:D[i].name,year:D[i].year})),{name:'Cheema',id:'36345522',doi:'10.1016/j.heliyon.2022.e11290',year:2022,title:'Vitamin D supplementation for the prevention of total cancer incidence and mortality: An updated systematic review and meta-analysis.'}]
const find=p=>cases.find(c=>same(c.source,p))
export const url=x=>/^\d+$/.test(x.id)?'https://pubmed.ncbi.nlm.nih.gov/'+x.id+'/':x.doi?'https://doi.org/'+encodeURI(x.doi):''
let stored
async function notices(){
 if(stored)return stored
 const stream=new Blob([Uint8Array.from(atob(PACKED),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 const x=await new Response(stream).json()
 if(x.sha256!==registry.registry)throw Error('Index versions differ.')
 return stored=x.rows.concat(registry.rows.filter(r=>!r[7]))
}
const paperKey=value=>/^\d+$/.test(value)?{id:value}:{doi:value}
async function online(v,local,add,progress){
 progress('Checking the publication record')
 let paper=local?.source||pooled.find(r=>same(r,paperKey(v)))
 if(!paper)try{paper=await resolve(v)}catch{
 add('Coverage','Lookup unavailable','Check the identifier and your connection. Only the supplied identifier can be screened locally.','Gap')
 return {paper:{...paperKey(v),title:v}}
 }
 const curated=find(paper)
 const safe=async(name,task)=>{try{return await task()}catch{add('Coverage',name,'No verified response. Try again or supply the paper file.','Gap')}}
 const [med,work,network]=await Promise.all([
 safe('Europe PMC metadata',()=>refresh(paper,AbortSignal.timeout(11000))),
 paper.doi&&safe('Crossref metadata',()=>fetchWork(paper.doi,AbortSignal.timeout(11000))),
 !curated&&safe('Citation records',()=>citations(paper))
 ])
 let input={}
 const pmc=med?.pmcid||paper.pmc
 if(/^PMC\d+$/.test(pmc)){
 progress('Checking open full text')
 input=await safe('Full text unavailable',async()=>{
 const r=await fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/'+pmc+'/fullTextXML',{credentials:'omit',signal:AbortSignal.timeout(16000)})
 if(!r.ok)throw Error()
 const a=article(await r.text())
 if(!same(a.paper,paper))throw Error()
 return a
 })||{}
 }
 if(work){
 const updates=digestUpdates(paper.doi,work,new Date().toISOString().slice(0,10)).updates
 add('Sources','Crossref updates',updates.length+' linked update records. Coverage depends on the publisher.')
 for(const u of updates)add('Sources',u.type+' · '+u.direction,u.doi,'Review',url(u))
 if(!input.rows)input.rows=(work.reference||[]).flatMap((x,i)=>x.DOI?[{label:String(i+1),doi:key(x.DOI),title:x['article-title']||''}]:[])
 if(!input.text&&work.abstract)input.text=work.abstract.replace(/<[^>]*>/g,' ')
 }
 if(!input.targets){
 if(med?.abstractText)input.text=med.abstractText.replace(/<[^>]*>/g,' ')
 add('Coverage','Limited article access',(input.text?'Only the abstract was available. ':'No article text retrieved. ')+'Upload the full paper for a deeper check. Crossref references include only deposited DOIs.','Gap')
 }
 if(!curated&&network?.list.length&&paper.id){
 progress('Locating passages in citing papers')
 const race=async(action,ms)=>Promise.race([action,new Promise((_,reject)=>setTimeout(()=>reject(Error()),ms))])
 try{
 const pool=await race(openPapers(paper,network.list),7500)
 const subset=pool.slice(0,4)
 let found=0
 await Promise.allSettled(subset.map(async a=>{
 const passages=await race(contexts(paper,{...a}),11000)
 found++
 for(const passage of passages.slice(0,3))add('Passages',a.name+' · '+a.year,passage.slice(0,900)+'  [Check the full context before assigning reliance.]','Review',url(a))
 }))
 add('Passages','Open citation passages',found+' citing records with a matched passage among '+subset.length+' attempted. '+pool.length+' open candidates identified on this page. Up to three snippets per record, limited to 900 characters. No automatic source losses.',found?'Checked':'Gap')
 }catch{add('Coverage','Citation passage search','The open text index did not respond.','Gap')}
 }
 return {...input,paper,med,network}
}
function extract(text,pages){
 const rows=[]
 text.split('\n').forEach((s,i)=>{
 for(const m of s.matchAll(/\b10\.\d{4,9}\/[-a-z0-9._;()/:+]{1,450}|\bPMID\s*:?\s*(\d{4,9})\b/gi)){
 const code=m[1]?'':m[0].toLowerCase().replace(/[.,;]+$/,'')
 rows.push({label:(pages?'Page ':'Line ')+(i+1),doi:code.endsWith(')')&&!code.includes('(')?code.slice(0,-1):code,id:m[1]||''})
 }
 })
 return rows
}
export async function investigate(value,progress=()=>{},demo=false){
 const findings=[],sheets=[]
 const add=(group,title,detail,state='Checked',href='')=>findings.push({group,title,detail,state,href})
 let input
 if(value==='example:trials')input={file:'Vitamin D and cancer mortality',workbook:true,tables:[{headers:['study','a','n','c','m'],rows:D.map(r=>[r.name,r.a,r.n,r.c,r.m].map(String)),name:'Cheema · Figure 3'}]}
 else if(typeof value==='string'){
 const v=parse(value),c=find(paperKey(v))
 input=demo&&c?{paper:c.source}:await online(v,c,add,progress)
 }else input=await intake(value,progress)
 progress('Comparing references and reported results')
 for(const gap of input.gaps||[])add('Coverage','File coverage',gap,'Gap')
 const {text,targets,markers,trials,network,workbook}=input
 if(input.file&&text&&!input.paper){
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const first=text.slice(0,5000)
 const matches=cases.filter(c=>first.toLowerCase().includes(c.source.doi)&&norm(first).includes(norm(c.source.title)))
 if(matches.length===1){
 input.paper=matches[0].source
 add('Sources','Possible local case match','The opening text contains both this title and DOI. The tower uses the saved review. Confirm that this is the source paper.','Review',url(input.paper))
 }
 }
 const curated=find(input.paper||{})
 const paper=curated?.source||input.paper||{}
 const list=curated?.records||network?.list||[]
 const lost=list.filter(x=>x.lost)
 const checked=list.filter(x=>x.hasContext).length
 if(paper.id==='40082415')add('Statistics','Survival sensitivity','Review four pooled estimates, including a subgroup where one omission changes whether the interval includes 1.','Review','survival.html')
 if(paper.id==='42974505')add('Data','Workbook reconstruction','Inspect the matched sequence, alternative explanations and sensitivity to omissions.','Review','orchid.html')
 if(curated||network){
 add('Citations','Citation coverage',list.length+' records loaded from '+(curated?'the reviewed local snapshot':network.index+' of '+(network.total??'unknown')+' indexed')+'. '+checked+' with reviewed passages. '+(list.length-checked)+' without a verified passage in this view.',network?.total===null?'Gap':'Checked')
 if(curated===jiang)add('Citations','Next generation','4,740 later papers across 18 branches. Open the map for the status of each path.','Checked','network.html')
 for(const r of [...lost,...list.filter(x=>!x.lost)]){
 add('Citations',(r.name||r.title||'Citation')+' '+(r.year||''),[r.loc,r.ref&&'Ref. '+r.ref,r.reason||r.title].filter(Boolean).join(' · '),r.lost?'Source loss':r.priority?'Review':r.hasContext?'Checked':'Gap',r.passageLink||url(r))
 }
 }
 for(const r of scopes.filter(x=>x.paper===paper.id))add('Sources',r.kind+' · scope',r.finding,'Review',r.source)
 if(curated?.source.items)add('Sources','Figure scope',curated.source.fig+' · Select a specific panel in the original case. The unified report withholds automatic losses for panel-level questions.','Review','index.html?pmid='+paper.id)
 const med=input.med||matchRecord(paper,saved)
 if(med){
 const result=describe(med)
 add('Sources','Europe PMC · '+(input.med?'live lookup':'saved record'),result.labels.join(', ')||'No tracked notice label on this record.',result.labels.length?'Review':'Checked',url(paper))
 for(const [id,rel] of result.links)add('Sources',rel,'Linked PMID '+id,'Checked',url({id}))
 }
 if(paper.id||paper.doi){
 const g=projectOverlap(grants,paper,list)
 if(g.sourceLinks)add('Sources','NIH project overlap',g.sourceLinks.length+' project links. '+g.shared.length+' citing papers share a project among '+g.reviewed+' checked. A shared project cannot establish who paid for a finding.','Checked','index.html?view=citations&pmid='+paper.id+'#projects')
 else add('Coverage','Funding coverage','This paper is outside the local NIH project sample.','Gap')
 }
 const trial=pooled.findIndex(x=>same(x,paper))
 if(trial>=0){
 sheets.push({name:'Cheema · Cancer mortality',model:{studies:D,...influence(D)},example:trial<D.length?trial:0})
 add('Statistics','Cheema · Figure 3','Seven trials. Pull one study to recalculate the pooled risk ratio and 95% confidence interval. This sensitivity analysis assumes the published arm counts.','Checked','https://doi.org/10.1016/j.heliyon.2022.e11290')
 }
 const refs=input.rows||extract((text||'').slice(0,1500000),input.pages)
 for(const t of input.tables||[]){
 const headers=t.headers.map(v=>v.trim().toLowerCase())
 const doi=headers.indexOf('doi'),pmid=headers.indexOf('pmid')
 if(doi>=0||pmid>=0)t.rows.forEach((r,i)=>{
 const d=key(r[doi]?.trim()).replace(/^https?:\/\/doi.org\//,''),p=r[pmid]?.trim()
 if(d||p)refs.push({label:t.name+' #'+(i+1),doi:d,id:p||''})
 })
 try{sheets.push(sheet(t,add))}catch(e){add('Coverage',t.name,e.message,'Gap')}
 }
 const ids=[...(paper.id||paper.doi?[{...paper,label:'Source'}]:[]),...refs]
 if(ids.length)try{
 const index=await notices(),rows=compare(ids.slice(0,10000),index)
 add('Sources','Publication notice index',rows.length+' identifiers or pairs checked against '+index.length.toLocaleString('en-US')+' records. '+rows.filter(x=>x.hits.length).length+' matches. Snapshot from December 2026. A match can point to a notice itself.', 'Checked','batch.html')
 if(ids.length>10000)add('Coverage','Identifier limit','Only the first 10,000 entries were checked.','Gap')
 for(const r of rows){
 for(const h of r.hits)if(Object.hasOwn(warnings,h.key))add('Sources',r.label+' · Check notice type',warnings[h.key][0],'Review',url({id:warnings[h.key][1]}))
 else add('Sources',r.label+' · '+h.kind,[r.doi||r.id,h.date,h.role==='notice'?'Identifies the notice':'Identifies the original paper',h.evidence==='conflict'?'Conflicting identifiers':'Matched by '+h.evidence].join(' · '),'Review',url({id:h.noticeId,doi:h.noticeDoi}))
 const location=resolveLocation(r),pair=checkPair(r)
 if(location?.article)add('Sources',r.label+' · Article number conflict',location.distinct+' records in '+location.journal+'. Check '+r.articleNumber+', '+r.doi+' and '+r.id+'.','Review',url(location.article))
 if(pair.state==='different')add('Sources',r.label+' · DOI differs',r.doi+' versus '+pair.expected+' in the saved PubMed sample.','Review',url(r))
 }
 for(const g of repeatedKeys(refs.slice(0,10000)))add('Sources',g.status, g.field+' · '+g.key+' · '+g.positions.slice(0,15).map(i=>refs[i].label).join(', ')+'. Repeated mentions may be intentional.','Review')
 }catch(e){add('Coverage','Index check incomplete',e.message,'Gap')}
 if(input.structured){
 const {tables,refs}=input.structured
 for(const t of tables){
 const author=t.headers.findIndex(h=>/^(first )?authors?$/i.test(h)),when=t.headers.findIndex(h=>/^(publication )?year$/i.test(h))
 if(author>=0&&when>=0){
 const c=compareTable(t,refs,{author,when,category:author})
 const conflicts=c.results.filter(r=>r.decision==='Check marker conflict')
 add('Sources',t.name+' · author and year',conflicts.length+' marker conflicts. '+c.results.filter(r=>r.decision==='Marker and author-year agree').length+' agreements among '+c.results.length+' records. '+conflicts.slice(0,10).map(r=>'Row '+r.row+' '+r.author+' '+r.year).join(', '),conflicts.length?'Review':'Checked')
 }
 for(const [i,h]of t.headers.entries())if(/^(drug|trial|compound|intervention|treatment|study name|trial name)s?$/i.test(h)){
 const check=checkOffsets(t,refs,i)
 add('Sources',t.name+' · '+h,check.tested+' eligible. '+check.aligned+' aligned. '+check.runs.length+' consecutive shifts. '+check.runs.slice(0,10).map(v=>'Rows '+v.first+'–'+v.last+' shift '+v.offset).join(', '),check.runs.length?'Review':check.tested?'Checked':'Gap')
 }
 }
 }
 if(input.images){
 const {count,matches,missed}=input.images
 add('Figures','Embedded PDF images',count+' raster placements screened at 100 × 100 pixels or larger. '+missed+' pages could not be checked. Exact decoded pixels only. Vector graphics and cropped panels need manual review.',count&&!missed?'Checked':'Gap')
 for(const pair of matches)add('Figures','Same embedded pixels','Pages '+pair.pages.join(', ')+' · '+pair.width+' × '+pair.height+'. Check for a repeated logo, shared control or legend.','Review')
 }
 if(markers){
 add('Sources','Citation markers',markers.checked+' checked. '+markers.unparsed+' unparsed, '+markers.ambiguous+' ambiguous, '+input.skipped.length+' references without a usable identifier pair.')
 for(const r of markers.flags)add('Sources','Citation target mismatch',r.anchor+' · Printed '+r.visible+' points to '+r.targets,'Review')
 for(const r of trials.flags)add('Sources','Trial name differs',r.trial+' vs '+r.titleTrials+' at '+r.anchor,'Review')
 add('Sources','Figure and table links',targets.length+' markers. '+targets.filter(x=>x.status==='Unparsed').length+' unparsed.')
 for(const r of targets.filter(x=>!['Same label','Unparsed'].includes(x.status)))add('Sources',r.status,r.section+' · '+r.marker+' → '+(r.label||r.rid),'Review')
 }
 if(text){
 if(!markers)add('Coverage','Text extraction','Printed identifiers are mentions. PDF line breaks, columns and formulas may distort them. Only JATS permits structured citation and figure target checks.','Gap')
 try{
 const tests=prose(text.slice(0,1500000))
 add('Statistics','Reported test statistics',tests.length+' explicit t, z, F or χ² statements recognized. Two-sided t and z assumed. Check original formatting and adjusted tests.',tests.length?'Checked':'Gap')
 for(const r of tests)add('Statistics',r.raw,(input.pages?'Page ':'Line ')+r.line+' · '+(r.error||r.result.verdict+' · calculated p = '+r.result.center.toPrecision(5))+(r.oneSided?.length?' · Check a possible one-sided test.':'')+(r.eta?' · Partial η² '+(r.eta.agrees?'compatible':'differs'):'') ,r.error?'Gap':r.result.verdict!=='Values can agree'||r.eta&&!r.eta.agrees?'Review':'Checked')
 if(text.length>1500000)add('Coverage','Text limit','Analyzed the first 1.5 million characters.','Gap')
 }catch(e){add('Coverage','Statistical checks',e.message,'Gap')}
 }
 if(!workbook){
 if(!list.length&&input.file)add('Coverage','Downstream citations','Local files are never sent to an index. Enter the DOI separately to look for citing papers.','Gap')
 if(!text)add('Coverage','Full text needed','The local record has no article body to recalculate. Upload the paper to check reported tests.','Gap')
 if(!ids.length)add('Coverage','No article identifiers','No DOI or PMID was recognized in the text.','Gap')
 add('Coverage','Visual evidence','Select the source panels and a plausible comparison by hand. Numerical checks cannot establish image reuse.','Gap','plates.html')
 }
 if(workbook)add('Coverage','Spreadsheet assumptions','First nonempty row supplies headers. Numbers count records after the header. Row removal measures sensitivity only. Check identifiers, units and rounding.','Checked','lab.html')
 if(value==='example:trials')add('Sources','Cheema et al. · Figure 3','Cancer mortality, seven randomized trials. Counts from the published comparison.','Checked','https://doi.org/10.1016/j.heliyon.2022.e11290')
 return {paper,title:paper.title||input.file,file:input.file,list,lost,checked,refs,findings,sheets,workbook:workbook||trial>=0,curated:!!curated,created:new Date().toISOString()}
}
