import review from '../cases/review-ids.json'
import discrepancies from '../cases/pair-audit.json'
const $=id=>document.getElementById(id)
const paper=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const doi=id=>'https://doi.org/'+id
const examples={
 1:['Right numbers, wrong source','The review gives 2022 estimates for new cancer cases and deaths in China. Reference 1 names a 2009 water journal paper. The author list, year and pages match a study about landfill waste. A 2024 national cancer report independently gives both counts, 4,824,700 and 2,574,200. That checks the two estimates only. It does not verify the separate ranking claim.',[['Water journal paper',doi('10.4236/jwarp.2009.14034')],['Independent source',paper('39036382')]]],
 5:['Two indexers, two studies','The authors give a journal, year and pages without a DOI. The printed pages S11–16 match the PMC link. Crossref points to pages 145–151. Both articles concern stroke. The review uses this citation for a general statement about cancer prevention.',[['Crossref destination',paper('11171876')]]],
 66:['A different disease','The discussion uses this reference for a claim about miR-17 and liver cancer prognosis. The linked record describes miR-200b in bone cancer. The publisher later retracted that study, years before this review. Check the mismatch separately from the retraction.',[['Read the notice',paper('34511931')]]],
 96:['Three different leads','The sentence describes miR-17 and laryngeal cancer. The reference metadata lead to a paper on miR-18a and esophageal cancer. The printed DOI leads to a retraction notice for a zebrafish study. Reference 52 is a closer topical match, but its title attributes the effect to silencing the marker. A simple link replacement would leave the direction in question.',[['The other notice',paper('39855989')],['Compare reference 52','#52']]],
 98:['One citation used twice','A grouped passage cites 98–100. A separate statement on cell death cites 98 alone. Removing the retracted paper cuts the only cited support for that narrower statement. The grouped passage still needs the other sources checked.',[['Read the retraction',paper('34314618')],['Timing and evidence','./timeline.html']]],
 120:['Partial support','The printed DOI leads to a paper about the gut virome. The authors, journal and pages match the 2009 record linked by PMID. It reports a plasma measurement of miR-17-3p in a smaller group. Its independent validation result highlights miR-92. Keep the reported observation separate from a claim of validated screening performance.',[['Check the abstract',paper('19201770')]]]
}
const add=(p,tag,text)=>{const x=document.createElement(tag);x.textContent=text;p.append(x);return x}
function link(p,text,url){
 const a=add(p,'a',text+(url.startsWith('#')?'':' ↗'));a.href=url
 if(url.startsWith('https:')){a.target='_blank';a.rel='noreferrer'}
}
const group=r=>!r.med?'missing':r.med===r.xml?'same':'different'
const printed=r=>r.origin==='publisher'
for(const row of review.rows){
 const n=row.number
 add($('choose'),'option',n).value=n
 if(!printed(row))continue
 const b=add($('chart'),'button',n)
 b.dataset.type=group(row)
 b.setAttribute('aria-label','Reference '+n+' · '+({same:'same DOI',different:'different DOI',missing:'comparison missing'})[group(row)])
 b.onclick=()=>location.hash=n
}
for(const [n,[title]] of Object.entries(examples)){
 const b=add($('switch'),'button',n+' / '+title)
 b.value=n;b.onclick=()=>location.hash=n
}
$('choose').onchange=()=>location.hash=$('choose').value
function show(){
 const n=Number(location.hash.slice(1))||1
 const r=review.rows[n-1]||review.rows[0]
 const target=$('focus')
 $('choose').value=r.number
 target.replaceChildren()
 for(const b of document.querySelectorAll('#switch button,#chart button'))b.setAttribute('aria-pressed',String(+(b.value||b.textContent)===r.number))
 add(target,'small','Reference '+r.number+' / PDF page '+r.page)
 const sample=examples[r.number]
 if(sample){
  add(target,'h2',sample[0]);add(target,'p',sample[1])
  for(const [name,url]of sample[2])link(target,name,url)
 }else add(target,'p','Identifier check only. The claim and its independent support remain to be reviewed.')
 const description=add(target,'div','')
 link(description,'Read the citation','https://pmc.ncbi.nlm.nih.gov/articles/PMC13230222/#B'+r.number)
 link(description,'Check the PDF','https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2026.1787691/pdf#page='+r.page)
 const destination=discrepancies.find(x=>x.refs.some(v=>v.id==='42245728'&&v.key==='B'+r.number))
 const left=add(target,'div','')
 add(left,'strong',printed(r)?'Printed DOI':'No DOI printed in this entry')
 if(printed(r)){
  if(destination?.otherTitle)add(left,'b',destination.otherTitle)
  link(left,r.crossref,doi(r.crossref))
 }else if(r.crossref)link(left,'Crossref match · '+r.crossref,doi(r.crossref))
 const right=add(target,'div','')
 if(r.pmid){
  add(right,'strong','PubMed record linked by PMC')
  add(right,'b',r.title)
  link(right,'PMID '+r.pmid,paper(r.pmid))
  if(r.med)link(right,r.med,doi(r.med))
  else add(right,'p','The MED record lacks a DOI. This comparison stays open.')
 }else add(right,'p','No structured DOI or PubMed ID in this XML reference.')
}
window.addEventListener('hashchange',show);show()
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('save').onclick=()=>download('reference-check-42245728',{...review,examples})
const all=discrepancies.flatMap(({refs,...row})=>refs.map(ref=>({...row,...{citing:ref.id,pmc:ref.pmc,locator:ref.key}})))
let subset=[]
for(const name of [...new Set(all.map(x=>x.status))].sort())add($('filter'),'option',name+' · '+all.filter(x=>x.status===name).length).value=name
function draw(){
 const q=$('query').value.trim().toLowerCase(),type=$('filter').value
 subset=all.filter(x=>(!type||x.status===type)&&Object.values(x).join(' ').toLowerCase().includes(q))
 $('status').textContent=subset.length+' entries · '+new Set(subset.map(x=>x.citing)).size+' citing papers'
 $('subset').disabled=!subset.length;$('cases').replaceChildren()
 for(const x of subset){
  const item=add($('cases'),'details','')
  add(item,'summary',x.status+' · '+x.citing+' / '+x.locator)
  add(item,'p',x.title)
  link(item,'PMID '+x.id,paper(x.id));link(item,'Indexed DOI',doi(x.canonical))
  add(item,'p',x.otherTitle||'No separate article title confirmed.')
  link(item,'XML DOI · '+x.xmlDoi,doi(x.xmlDoi))
  link(item,'See reference','https://pmc.ncbi.nlm.nih.gov/articles/'+x.pmc+'/#'+x.locator)
 }
}
$('filter').onchange=$('query').oninput=draw
$('subset').onclick=()=>download('identifier-review',subset)
draw()
