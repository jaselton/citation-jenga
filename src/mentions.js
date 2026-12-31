import ledger from '../cases/trial-mentions.json'
const notes={
 'PMC/PMC12739596':'Conference abstract · same Texas trial ID, enrollment and duration. Count the trial once.',
 'MED/40104524':'Journal report for Texas. The Butler ID also appears in discussion, describing a different study.',
 'PPR/PPR811903':'Earlier preprint linked to the journal report. Both identify the Texas cohort.',
 'MED/38735597':'Check the drug name. The discussion groups both IDs under 3TC. Butler lists Emtriva, whereas Texas lists 3TC.',
 'MED/37591720':'The two registry links are in references R201 and R202. Superscript references in the text point to them.',
 'MED/40368603':'Both IDs occur in a discussion of other research.',
 'MED/34670118':'The authors mention the initiation of both trials.'
}
export function mentions({$,add,link,more,download}){
 const rows=Object.entries(ledger.docs).map(([key,p])=>({key,...p,note:notes[key],matches:ledger.paths.filter(r=>r.key===key)}))
 const mode=$('mentionMode'),query=$('mentionQuery'),root=$('mentionResults')
 let selected=[]
 function draw(){
   root.replaceChildren()
   const q=query.value.toLowerCase().trim()
   selected=rows.filter(r=>{
    if(mode.value==='both'&&r.matches.length<2||mode.value==='notes'&&!r.note)return false
    if(mode.value==='detached'&&!r.matches.some(m=>m.locations.some(l=>l.kind==='Detached table')))return false
    if(mode.value.startsWith('NCT')&&!r.matches.some(m=>m.nct===mode.value))return false
    return [r.title,r.key,r.doi,r.pmc,r.year,r.note].join(' ').toLowerCase().includes(q)
   })
   $('mentionTotal').textContent=selected.length+' records · All trial links in each matching record are shown.'
   $('mentionSave').disabled=!selected.length
   for(const row of selected){
    const el=more(root,row.year+' · '+row.title)
    if(row.note)add(el,'p',row.note)
    for(const m of row.matches){
      add(el,'h3',m.nct)
      for(const h of m.locations){
       const label=h.kind+(h.section?' · '+h.section:'')
       const p=add(el,'p','')
       if(row.pmc)link(p,label,'https://pmc.ncbi.nlm.nih.gov/articles/'+row.pmc+'/#'+encodeURIComponent(h.anchor))
       else link(p,label,'https://europepmc.org/article/'+row.key)
      }
    }
    if(row.sha256)add(el,'p','XML SHA-256 · '+row.sha256)
   }
 }
 mode.onchange=query.oninput=draw
 $('mentionSave').onclick=()=>download({compiled:ledger.compiled,scope:'Exact markers. Only the annotated passages have an interpretive note. No automatic result attribution.',records:selected},'trial-mentions')
 draw()
}
