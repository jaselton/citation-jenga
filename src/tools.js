const $=id=>document.getElementById(id)
const routes=[
 ['papers','Explore a paper','Enter a DOI or PubMed ID to build a citation tower.','index.html','jiang pmid pull retraction 3d reliance'],
 ['papers','Pull the kidney study','Ten records include two notices. What did the other papers actually use?','index.html?pmid=40019790','Yu Kim Du retraction PAK4 correction kidney'],
 ['papers','Pull the plaque study','Two claims rely on a follow-up study. What can the earlier study tell us?','index.html?pmid=40192608','KETO-CTA Soto-Mota ApoB diet plaque LDL retraction'],
 ['trials','Compare 16 reports','Pull a report and check why 12 treated patients became 11 observations.','remission.html','Angeletti Pedapati response proportions kidney meta-analysis REML'],
 ['trials','Pull a survival study','See what changes in four pooled estimates when you remove one study.','survival.html','D-VRD meta-analysis hazard ratios Joseph subgroup myeloma'],
 ['data','Set 20 rows aside','Compare orchid scent profiles and explore 1,200 ways to exclude matching rows.','orchid.html','seed 42 Blacklight RNG Sasso PERMANOVA sensitivity'],
 ['trials','Trace trial headcounts','Reconcile enrollment, follow-up and outcome groups in two cancer trials.','trials.html#enrollment','GRIFFIN PERSEUS participant flow randomized denominator attrition'],
 ['trials','Test excluded participants','Could outcomes among people left out of a comparison reverse the raw response gap?','trials.html#response','missing data attrition excluded bounds GRIFFIN'],
 ['numbers','Check a whole-number average','Can the reported mean and standard deviation come from integer counts?','lab.html#counts','GRIM rounding counts items SD'],
 ['numbers','Check results in a paragraph','Find adjacent statistics, p-values and partial eta squared in pasted text.','lab.html#prose','statcheck ANOVA reporting test rounding prose'],
 ['trials','Inspect the 91% label','Change one interval assumption and test how rounding affects a result.','survival.html#intervals','Joseph statistical uncertainty cohort'],
 ['trials','Check an outcome label','Compare a reported gap against two table rows and allow for rounding.','survival.html#endpoints','PERSEUS endpoint difference percentage points survival'],
 ['papers','Check a bibliography','Screen a list or a JATS article against 75,108 update records offline.','batch.html','doi pmid xml retracted retraction watch correction'],
 ['papers','Check repeated references','See one DOI beside two titles in a retracted review.','batch.html#tare','duplicate title DOI SARAH TARE'],
 ['papers','Follow a correction','Check 129 citing records and compare printed numbers with their links.','citations.html','errata correction publication XML original markers'],
 ['papers','Check trial names','Compare trial names in a sentence and its cited title.','batch.html#named','ICARIA IKEMA names citations myeloma'],
 ['reviews','Compare review notes','Find duplicate observations and differing decisions across notebooks.','desk.html','reviewers issues compare notebooks triage'],
 ['papers','Verify a reference','Compare the papers identified by a DOI and a PubMed ID.','identity.html','pmid wrong doi conflict correction'],
 ['papers','Follow the footnotes','Compare printed DOIs with two indexes and inspect six claims.','review.html','146 review references zhang doi'],
 ['papers','Check notice dates','Compare publication, acceptance and retraction dates.','timeline.html','retraction watch correction huang'],
 ['reviews','Test a retraction rate','Compare a public claim with annual counts across all fields.','timeline.html#counts','percent covid 2021 2022'],
 ['papers','Trace a claim','Search 4,740 later papers in the Jiang citation network.','network.html','dependencies second generation paths'],
 ['papers','Follow Weng’s citations','Check 411 paths and compare the two claims at each step.','branches.html','weng second generation pancreatic cancer LINC01133'],
 ['papers','Compare versions','See which references changed between a preprint and a journal paper.','versions.html','doi bibliography'],
 ['figures','Compare images','Align two local figures and inspect overlap, contrast and detail.','figures.html','image panel rotate flip'],
 ['figures','Inspect figure pairs','Compare published images across four cancer papers and their controls.','plates.html','image chen yang yuan aytes'],
 ['figures','Follow the citations','See how 499 papers cite those four image cases.','paths.html','notice retracted image'],
 ['data','Inspect a spreadsheet','Check a CSV or TSV for repeated or similar profiles, missing rows and outliers.','lab.html#table','data gao'],
 ['data','Compare measurements','Look for repeated sequences and values that differ by a scale factor.','lab.html#scaling','brown workbook assay'],
 ['papers','Trace a second source','Check why one marker survives after Weng is removed.','index.html?pmid=30580676','Weng Lin Oketch 29 cancer marker pancreatic'],
 ['figures','Read a plot','Calibrate a chart and check whether the line shows the mean.','plots.html','runners mean SD standard deviation digitize graph'],
 ['numbers','Check a correlation','Which sample sizes fit the reported correlation and p-value?','lab.html#pearson','Pearson sample size Li ovarian rounding'],
 ['numbers','Recalculate a table','Paste two columns of counts for Pearson and exact tests.','zhao.html','zhao chi square fisher statistics breast'],
 ['numbers','Verify a p-value','Check a published statistic against its probability and rounding.','lab.html#recompute','t test f chi square statistics'],
 ['numbers','Check multiple tests','Compare adjustments for a family of p-values.','lab.html#family','holm bonferroni multiple testing'],
 ['papers','Audit a review','Match study names, years and numbered table citations to the bibliography.','lab.html#bibliography','xml meta analysis JATS offset shifted zeng'],
 ['reviews','Count reproducible claims','Compare 551 claims across 143 assessed papers or paste your own counts.','lab.html#score','SCORE reproducibility weighting coverage'],
 ['reviews','Match the same claim','Check 81 outcomes tested with both original and independent evidence.','paired.html','SCORE replication aliases reproduction'],
 ['trials','Check overlapping trials','See what changes when six overlapping reports come out.','lab.html#overlapping','duplicate publication tramer ondansetron meta analysis participants'],
 ['trials','Remove a trial','Recalculate a pooled risk ratio and compare each trial’s influence.','index.html?pmid=35026158','cheema neale leave one out meta analysis'],
 ['trials','Trace a grant or trial','Match registry IDs to papers and check funding totals for overlap.','trials.html','NIH Brown NCT grant awards'],
 ['numbers','Combine two groups','Can missing observations explain an unexpected overall average?','lab.html#combine','weighted mean standard deviation subgroup Angeletti'],
 ['data','Compare public lists','See which DOI records were added, revised or removed.','lab.html#register','spreadsheet changes blacklight csv']
]
const groups={all:'All',papers:'Citations',data:'Spreadsheets',figures:'Figures',numbers:'Statistics',trials:'Trials & funding',reviews:'Review notes & replication'}
const selected=()=>Object.hasOwn(groups,location.hash.slice(1))?location.hash.slice(1):'all'
for(const [id,label] of Object.entries(groups)){
 const a=document.createElement('a')
 a.href='#'+id
 a.textContent=label
 a.append(document.createElement('span'))
 $('groups').append(a)
}
function render(){
 const current=selected()
 const counts=Object.fromEntries(Object.keys(groups).map(k=>[k,0]))
 const terms=$('filter').value.toLowerCase().trim().split(/\s+/)
 $('directory').replaceChildren()
 routes.forEach(([group,name,text,page,tags],i)=>{
  if(!terms.every(t=>[name,text,tags].join(' ').toLowerCase().includes(t)))return
  counts[group]++
  counts.all++
  if(current!=='all'&&group!==current)return
  const a=document.createElement('a');a.className='row';a.href='./'+page
  a.innerHTML='<span class="num">'+String(i+1).padStart(2,'0')+'</span><strong>'+name+'</strong><span>'+text+'</span><i aria-hidden="true">→</i>'
  $('directory').append(a)
 })
 for(const a of $('groups').children){
  const key=a.hash.slice(1)
  a.setAttribute('aria-current',key===current?'true':'false')
  a.lastChild.textContent=' '+counts[key]
 }
 const count=counts[current]
 $('size').textContent=count+' of '+routes.length+' tools';$('empty').hidden=!!count
}
window.addEventListener('hashchange',render)
$('clear').onclick=()=>{
 $('filter').value=''
 if(selected()!=='all')location.hash='all'
 render()
 $('filter').focus()
}
$('filter').oninput=render
render()
const project=([x,y,z])=>[234+34*x-28*y,302+12*x+14*y-19*z].join(',')
function block(level,slot){
 const hot=level===4&&slot===1
 const flip=level%2===1
 const x=flip?-1.5:slot-1.5,y=flip?slot-1.5:-1.5
 const w=flip?2.96:.96,d=flip?.96:2.96,z=level
 const offset=hot?2.25:0
 const points=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([x,y])=>[x,y+offset])
 const shape=(idx,fill,opacity)=>'<polygon points="'+idx.map(n=>project([...points[n%4],z+(n>=4?.92:0)])).join(' ')+'" fill="'+fill+'" fill-opacity="'+opacity+'"/>'
 return '<g class="'+(hot?'pull':'plain')+'" stroke="'+(hot?'#fff2a0':'#f5e4d2')+'" stroke-opacity="'+(hot?1:.53)+'">'+
 shape([4,5,6,7],hot?'#ffea73':'url(#glass)',hot?1:.67)+shape([1,2,6,5],hot?'#bca12b':'#262722',.88)+shape([2,3,7,6],hot?'#ffdf37':'url(#glass)',1)+'</g>'
}
let tower=''
for(let k=0;k<13;k++)for(let slot=0;slot<3;slot++)tower+=block(k,slot)
$('blocks').innerHTML=tower
