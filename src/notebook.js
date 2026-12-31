export const states=['Open question','Depends on this source','Independent support found','Background only','Conflicting evidence']
export const fields=['claim','locator','basis','alternative']
const patterns={id:/^[1-9]\d{0,8}$/,doi:/^10\.\d{4,9}\/[^\s"<>]{1,400}$/i,pmc:/^PMC[1-9]\d*$/,key:/^(?:W\d+|[A-Z]{2,6}\/[A-Za-z0-9_.-]+)$/}
export function ids(record){
 const out={}
 for(const [k,re] of Object.entries(patterns)){
   const s=String(record?.[k]||'').trim()
   if(s.length<=410&&re.test(s))out[k]=k==='doi'?s.toLowerCase():s
 }
 return out
}
function valid(record){
 if(!record||typeof record!=='object'||!Object.keys(record).length||Object.entries(record).some(([k,v])=>typeof v!=='string'||ids(record)[k]!==v))throw Error('Missing or malformed identifier.')
}
function matches(a,b){
 const shared=Object.keys(a).filter(k=>Object.hasOwn(b,k))
 return shared.length>0&&shared.every(k=>a[k]===b[k])
}
function clean(note){
 if(!states.includes(note?.state)||fields.some(k=>typeof note[k]!=='string'||note[k].length>2000))throw Error('Check review fields and length.')
 if(!fields.some(k=>note[k].trim()))throw Error('Write a question or observation first.')
 if(note.state!==states[0]&&fields.some(k=>!note[k].trim()))throw Error('Add a claim, locator, evidence and alternative before classifying.')
 return Object.fromEntries(['state',...fields].map(k=>[k,note[k]]))
}
export function serialize(source,list,scope,notes){
 const root=ids(source);valid(root)
 const entries=Array.from(notes,([i,note])=>{
   const target=ids(list[i]);valid(target)
   return {target,...clean(note)}
 })
 if(!entries.length)throw Error('Add a note to a paper first.')
 const payload=JSON.stringify({format:'citation-jenga/notes-1',root,scope,saved:new Date().toISOString(),entries},null,2)
 if(new Blob([payload]).size>5000000)throw Error('Notes exceed 5 MB. Shorten them before saving.')
 restore(payload,source,list,scope)
 return payload
}
export function restore(text,source,list,scope){
 if(typeof text!=='string'||text.length>5000000)throw Error('Choose a notebook under 5 MB.')
 let doc
 try{doc=JSON.parse(text)}catch{throw Error('Choose a JSON notebook.')}
 if(doc?.format!=='citation-jenga/notes-1'||!Array.isArray(doc.entries)||!doc.entries.length||doc.entries.length>list.length)throw Error('Choose a compatible notes file for this tower.')
 valid(doc.root)
 if(!matches(doc.root,ids(source))||doc.scope!==scope)throw Error('The source or removal scope differs. Open the matching tower first.')
 const refs=list.map(ids),result=new Map()
 for(const row of doc.entries){
   valid(row?.target)
   const found=[]
   refs.forEach((ref,i)=>{if(matches(row.target,ref))found.push(i)})
   if(found.length!==1||result.has(found[0]))throw Error('A paper is missing, duplicated or ambiguous. No notes loaded.')
   result.set(found[0],clean(row))
 }
 return result
}
