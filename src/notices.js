import concernData from '../cases/concerns.json' with {type:'json'}
export function crossCheck(paper){
 const items=[]
 for(const [,kind,date,p,d,np,nd,,basis,dateType] of concernData.rows){
  const match=(id,code)=>(paper.id?String(paper.id)===id:!!paper.doi&&norm(paper.doi)===code)&&(!code||!paper.doi||norm(paper.doi)===code)
  if(match(p,d))items.push({kind,date,dateType,basis,id:np,role:'notice'})
  if(match(np,nd))items.push({kind,date,dateType,basis,id:p,role:'paper'})
 }
 return items.every(r=>r.dateType==="electronic")?items.sort((a,b)=>a.date.localeCompare(b.date)):items
}
import {digestUpdates,fetchUpdates,renderUpdates} from './crossref.js'
import savedUpdates from './updates.json' with {type:'json'}
// Europe PMC MED relations are directional. "Retraction of" belongs to the notice.
const relations = new Map([
 ['retraction in','Retracted paper'], ['retraction of','Retraction notice'],
 ['erratum in','Correction linked'], ['erratum for','Correction notice'],
 ['expression of concern in','Expression of concern linked'],
 ['expression of concern for','Expression of concern notice'],
 ['corrected and republished in','Corrected version linked'],
 ['corrected and republished from','Corrected republication']
])
const types = new Map([
 ['retracted publication','Retracted paper'],['retraction notice','Retraction notice'],
 ['retraction of publication','Retraction notice'],['published erratum','Correction notice'],
 ['expression of concern','Expression of concern notice']
])
const norm = s=>String(s??'').trim().toLowerCase()
const pmid = id=>/^[1-9]\d{0,8}$/.test(id)
export function matchRecord(paper,records) {
 const matches=records.filter(x=>x.source==='MED' && pmid(x.id) &&
   (paper.id ? String(x.id)===String(paper.id) : !!paper.doi && norm(x.doi)===norm(paper.doi)) &&
   (!paper.doi||!x.doi||norm(x.doi)===norm(paper.doi)))
 return matches.length===1 ? matches[0] : null
}
export function describe(x){
 const labels=new Set(),links=new Map()
 for(const type of x.pubTypeList?.pubType??[]){
   const label=types.get(norm(type))
   if(label)labels.add(label)
 }
 for(const r of x.commentCorrectionList?.commentCorrection??[]){
   const label=relations.get(norm(r.type))
   if(!label)continue
   labels.add(label)
   if(r.source==='MED' && pmid(r.id))links.set(r.id,r.type)
 }
 return {labels:[...labels],links:[...links]}
}
export async function refresh(paper,signal){
 const query=paper.id?'EXT_ID:'+paper.id+' AND SRC:MED':'DOI:"'+paper.doi+'" AND SRC:MED'
 const url='https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&pageSize=5&query='+encodeURIComponent(query)
 const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('Index unavailable')
 const body=await response.json()
 if(body.hitCount!==1)throw Error('Expected one MED result')
 const record=matchRecord(paper,body.resultList.result)
 if(!record)throw Error('Identity mismatch')
 return {...record,checked:new Date().toISOString().slice(0,10)}
}
let pending,other
export function mountNotices(root,paper,cache,notes=[]){
 pending?.abort();other?.abort()
 root.replaceChildren();root.open=false
 if(!paper)return
 const updates=crossCheck(paper)
 let current=matchRecord(paper,cache),source='Saved'
 const saved=savedUpdates.find(m=>norm(m.DOI)===norm(paper.doi))
 let cross=saved?digestUpdates(paper.doi,saved,'2026-12-31'):null
 const summary=document.createElement('summary'),body=document.createElement('div')
 const button=document.createElement('button'),status=document.createElement('span')
 status.setAttribute('role','status')
 function reference(id,text){
   const a=document.createElement('a')
   a.target='_blank';a.rel='noreferrer';a.href='https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
   a.textContent=text+' ↗';body.append(a,' ')
 }
 function show(){
   body.replaceChildren()
   const {labels,links}=describe(current||{})
   summary.textContent='Publication record · '+(current?labels.join(' · ')||'No selected notices found':'Not checked')
   if(updates.length){
     summary.textContent='Publication record · '+[...new Set(updates.map(x=>x.kind+(x.role==='paper'?' notice':'')))].join(' · ')+(current?' · Europe PMC checked':'')
     const heading=document.createElement('p')
     heading.textContent='Saved PubMed check · 31 Dec 2026 · '+updates.length+' linked records. Dates refer to notices.'
     body.append(heading)
     for(const r of updates){
       const line=document.createElement('p')
       line.textContent=r.kind+' · '+r.date+' ('+r.dateType+') · '+(r.basis==='editorial'?'editorial citation':'reciprocal PubMed links')
       body.append(line)
       reference(r.id,(r.role==='paper'?'Paper ':'Notice ')+r.id)
     }
     const a=document.createElement('a');a.href='./batch.html#concerns';a.textContent='Compare the indexes →'
     body.append(document.createElement('hr'),a,document.createElement('hr'))
     if(current)body.append('Europe PMC · '+(labels.join(' · ')||'No selected notices found')+' · ')
   }
   if(cross?.updates.length)summary.textContent+=' · Crossref '+[...new Set(cross.updates.map(u=>u.type+(u.self?' self-link':u.direction==='update-to'?' notice':' linked')))].join(', ')
   if(current){
     body.append(source+' '+current.checked+' · Europe PMC / ')
     reference(current.id,'PMID '+current.id)
     for(const [id,type] of links){
       reference(id,type+' '+id)
       const note=notes.find(n=>(n.paper===current.id&&n.notice===id)||(n.notice===current.id&&n.paper===id))
       if(note){
         const p=document.createElement('p'),a=document.createElement('a')
         a.textContent=note.kind+' ↗';a.href=note.source
         a.target='_blank';a.rel='noreferrer'
         p.append(a,' · '+note.finding);body.append(p)
       }
     }
   }
   const p=document.createElement('p')
   p.textContent='Checks PubMed records via Europe PMC for retractions, corrections and expressions of concern. Coverage can lag. Read the notice to see what changed. This check does not change the tower.'
   body.append(p)
 }
 button.type='button';button.textContent='Check Europe PMC now'
 button.onclick=async()=>{
   pending?.abort()
   const task=pending=new AbortController()
   const timer=setTimeout(()=>task.abort(),14000)
   button.disabled=true;status.textContent=' Checking…'
   try{
     const result=await refresh(paper,task.signal)
     if(task!==pending)return
     current=result;source='Checked';show();status.textContent=' Updated'
   }catch{
     status.textContent=' Could not confirm a unique matching record.'+(current?' Previous result retained.':' Status unknown.')
   }finally{clearTimeout(timer);button.disabled=false}
 }
 show();root.append(summary,body,button,status)
 if(paper.doi){
   const view=document.createElement('div'),check=document.createElement('button'),state=document.createElement('span')
   state.setAttribute('role','status')
   check.type='button';check.textContent='Check DOI with Crossref'
   renderUpdates(view,cross)
   check.onclick=async()=>{
     other?.abort()
     const task=other=new AbortController(),timer=setTimeout(()=>task.abort(),14000)
     check.disabled=true;state.textContent=' Checking…'
     try{
       const result=await fetchUpdates(paper.doi,task.signal)
       if(other!==task)return
       cross=result;renderUpdates(view,cross);show();state.textContent=' Updated'
     }catch{state.textContent=' Could not verify this DOI.'+(cross?' Previous result retained.':' Status unknown.')}
     finally{clearTimeout(timer);check.disabled=false}
   }
   root.append(view,check,state)
 }
 const archive=updates.length?{pubmed:{checked:'2026-12-31',updates}}:{}
 return ()=>current?{...archive,crossref:cross,id:current.id,doi:current.doi,checked:current.checked,index:'Europe PMC MED',...describe(current),
   scopedNotes:notes.filter(n=>describe(current).links.some(([id])=>(n.paper===current.id&&n.notice===id)||(n.notice===current.id&&n.paper===id)))}:cross?{...archive,crossref:cross}:updates.length?archive:null
}
