import {namedTrials} from './named-trials.js'
import {markerCheck} from './markers.js'
const pmid=s=>s.trim().replace(/^(?:pmid\s*:?\s*|https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/)/i,'').replace(/\/$/,'')
const doi=s=>s.trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i,'').toLowerCase()
const isId=s=>/^[1-9]\d{0,8}$/.test(s)
const isDoi=s=>/^10\.\d{4,9}\/[^\s"<>\\]+$/.test(s)&&s.length<=512
function pair(label,a,b){
 const id=pmid(a),code=doi(b)
 if((!id&&!code)||(id&&!isId(id))||(code&&!isDoi(code)))return null
 return {label,id,doi:code}
}
export function pasted(s){
 const rows=[],skipped=[]
 const lines=s.split(/\r?\n/)
 if(lines.length>10000)throw Error('Use at most 10,000 lines per check.')
 lines.forEach((text,i)=>{
  const t=text.trim()
  if(!t)return
  const label='Line '+(i+1)
  const parts=t.split(/[\t ]+/)
  let row=null
  if(isId(pmid(t)))row=pair(label,t,'')
  else if(isDoi(doi(t)))row=pair(label,'',t)
  else if(parts.length===2)row=isId(pmid(parts[0]))?pair(label,...parts):pair(label,parts[1],parts[0])
  if(row)rows.push(row);else skipped.push(label)
 })
 return {rows,skipped}
}
export function bibliography(xml){
 if(/<!ENTITY\s/i.test(xml)||/<!DOCTYPE[^>]*\[/i.test(xml))throw Error('Use XML without custom entities.')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror')||doc.documentElement.localName!=='article')throw Error('Expected one JATS article.')
 const rows=[],skipped=[]
 for(const r of doc.querySelectorAll('ref-list ref')){
  if(r.closest('article,sub-article')!==doc.documentElement)continue
  const label=(r.querySelector('label')?.textContent.trim()||r.id||'Entry '+(1+rows.length+skipped.length)).slice(0,100)
  const get=k=>[...r.querySelectorAll('pub-id[pub-id-type="'+k+'"]')].map(node=>node.textContent)
  const ids=get('pmid'),codes=get('doi')
  const row=ids.length<=1&&codes.length<=1?pair(label,ids[0]||'',codes[0]||''):null
  if(row){
   row.title=r.querySelector('article-title')?.textContent.trim().replace(/\s+/g,' ')||''
   const locators=r.querySelectorAll('elocation-id')
   if(locators.length===1&&/^[A-Za-z0-9]{5,24}$/.test(locators[0].textContent.trim()))row.articleNumber=locators[0].textContent.trim()
   rows.push(row)
  }else skipped.push(label)
 }
 return {rows,skipped,markers:markerCheck(doc),trials:namedTrials(doc)}
}
export function compare(rows,registry){
 const refs=new Map()
 for(const [i,r] of rows.entries()){
  for(const k of [r.id,r.doi])if(k){
   if(!refs.has(k))refs.set(k,new Set())
   refs.get(k).add(i)
  }
 }
 const hits=rows.map(()=>[])
 for(const [key,kind,date,p,d,np,nd]of registry){
  for(const [role,id,code]of [['original',p,d],['notice',np,nd]]){
   if(!refs.has(id)&&!refs.has(code))continue
   for(const i of new Set([...(refs.get(id)||[]),...(refs.get(code)||[])])){
    const r=rows[i]
    const conflict=!!((r.id&&id&&r.id!==id)||(r.doi&&code&&r.doi!==code))
    const evidence=conflict?'conflict':id&&code&&id===r.id&&code===r.doi?'both':id&&id===r.id?'PMID':'DOI'
    hits[i].push({key,kind,date,role,evidence,originalId:p,originalDoi:d,noticeId:np,noticeDoi:nd})
   }
  }
 }
 return rows.map((row,i)=>{
  const list=hits[i],roles=new Set(list.map(x=>x.role))
  const status=!list.length?'unmatched':list.some(x=>x.evidence==='conflict')?'conflict':roles.size>1?'mixed':list[0].role
  return {...row,status,hits:list}
 })
}

// A title match is a screening clue. Never merge two bibliography rows automatically.
export function titleKey(title){
 return (title||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
  .replace(/[αβγκδ]/g,c=>({α:'alpha',β:'beta',γ:'gamma',κ:'kappa',δ:'delta'})[c])
  .replace(/[^\p{L}\p{N}]/gu,'')
}
export function repeatedKeys(rows){
 const result=[]
 for(const k of ['doi','id','title']){
  const groups=new Map()
  rows.forEach((row,i)=>{
   const key=k==='title'?titleKey(row.title):row[k]
   if(!key||k==='title'&&key.length<20)return
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(i)
  })
  for(const [key,positions] of groups){
   if(positions.length<2)continue
   const group=positions.map(i=>rows[i])
   const distinct=fn=>new Set(group.map(fn).filter(Boolean)).size
   const ids=distinct(x=>x.id),dois=distinct(x=>x.doi)
   const different=ids>1||dois>1
   const titles=distinct(x=>titleKey(x.title))
   if(k==='title'&&!different)continue
   result.push({field:k,key,positions,status:different?'Different identifiers':titles>1?'Title variation':titles===1&&group.every(x=>titleKey(x.title))?'Repeated reference':'Check repeated ID'})
  }
 }
 return result
}
