import {restore,ids,fields} from './notebook.js'
export const choices=['Review needed','Same observation','Separate issues','Check source','Resolved together']
export const categories={
 conflict:'Identifiers disagree',different:'Different source or scope',repeat:'Matching note text',
 decision:'Different decisions',overlap:'Same location or claim',paper:'Same paper, other notes'
}
const norm=s=>s.trim().replace(/\s+/gu,' ')
const shares=(a,b)=>Object.keys(a).some(k=>a[k]===b[k])
const disagrees=(a,b)=>Object.keys(a).some(k=>Object.hasOwn(b,k)&&a[k]!==b[k])
export function classify(a,b){
 if(!shares(a.target,b.target))return null
 if(disagrees(a.target,b.target)||shares(a.root,b.root)&&disagrees(a.root,b.root))return 'conflict'
 if(a.scope!==b.scope||!shares(a.root,b.root))return 'different'
 if(['state',...fields].every(k=>norm(a[k])===norm(b[k])))return 'repeat'
 if(['locator','claim'].some(k=>norm(a[k])&&norm(a[k])===norm(b[k])))return a.state===b.state?'overlap':'decision'
 return 'paper'
}
function parseBook(doc){
 if(!['study','images'].includes(doc?.scope)||!Array.isArray(doc.entries)||doc.entries.length>500)throw Error('Choose a Citation Jenga notebook with up to 500 entries.')
 const list=doc.entries.map(e=>e?.target)
 const notes=restore(JSON.stringify(doc),doc.root,list,doc.scope)
 const entries=Array.from(notes,([i,n])=>({target:ids(list[i]),...n}))
 return {format:'citation-jenga/notes-1',root:ids(doc.root),scope:doc.scope,entries}
}
export function compareBooks(docs,decisions=[]){
 if(!Array.isArray(docs)||docs.length<2||docs.length>20)throw Error('Choose 2 to 20 notebooks together.')
 const books=docs.map(parseBook)
 const fingerprints=new Map(),copies=[]
 for(const [i,b] of books.entries()){
   const key=JSON.stringify([b.root,b.scope,b.entries.map(e=>JSON.stringify(e)).sort()])
   if(fingerprints.has(key))copies.push([fingerprints.get(key),i+1])
   else fingerprints.set(key,i+1)
 }
 const records=books.flatMap(({root,scope,entries},n)=>entries.map((entry,i)=>({book:n+1,row:i+1,root,scope,...entry})))
 if(records.length>2500)throw Error('Choose a smaller batch of up to 2,500 entries.')
 const byId=new Map(),pairs=[],used=new Set()
 records.forEach((r,i)=>{
   const candidates=new Set()
   for(const [k,v] of Object.entries(r.target)){
     const key=k+'='+v,seen=byId.get(key)||[]
     for(const j of seen)candidates.add(j)
     seen.push(i);byId.set(key,seen)
   }
   for(const j of candidates){
     const kind=classify(records[j],r)
     if(!kind||r.book===records[j].book)continue
     used.add(j);used.add(i)
     pairs.push({left:j,right:i,kind,choice:choices[0],reason:''})
   }
 })
 const seen=new Set()
 if(!Array.isArray(decisions))throw Error('Invalid review log.')
 const index=new Map(pairs.map(p=>[p.left+'/'+p.right,p]))
 for(const d of decisions){
   const key=d?.left+'/'+d?.right,p=index.get(key)
   if(!p||seen.has(key)||d.left!==p.left||d.right!==p.right||d.kind!==p.kind||!choices.includes(d.choice)||typeof d.reason!=='string'||d.reason.length>1200)throw Error('Review log does not match the notes.')
   seen.add(key);p.choice=d.choice;p.reason=d.reason
 }
 return {books,records,pairs,copies,unpaired:records.filter((r,i)=>!used.has(i))}
}
export function readBatch(texts){
 if(!texts.length||texts.length>20||texts.some(t=>typeof t!=='string')||texts.reduce((n,t)=>n+t.length,0)>16000000)throw Error('Choose notebooks or one review log under 16 MB combined.')
 const docs=texts.map(t=>JSON.parse(t))
 if(docs.length===1&&docs[0]?.format==='citation-jenga/comparisons-1')return compareBooks(docs[0].books,docs[0].decisions)
 return compareBooks(docs)
}
export function saveBatch(data){
 const text=JSON.stringify({format:'citation-jenga/comparisons-1',books:data.books,decisions:data.pairs.filter(p=>p.choice!==choices[0]||p.reason)})
 if(new Blob([text]).size>16000000)throw Error('Review log exceeds 16 MB. Use a smaller batch.')
 return text
}
