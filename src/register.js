import {parseTable} from './table.js'
const normalize=v=>v.trim().toLowerCase().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/,'')
function identify(raw){
 const id=normalize(raw)
 if(!/^10\.\d{4,9}\/[^\s<>"\x00-\x1f]{1,410}$/.test(id))throw Error('Expected a single DOI.')
 return id
}
export function register(text){
 const {headers,rows}=parseTable(text),cols=headers.map(v=>v.toLowerCase())
 if(new Set(cols).size!==cols.length)throw Error('Ambiguous column headings.')
 const keys=['doi','paper_link'].map(k=>cols.indexOf(k)).filter(i=>i>=0)
 const year=cols.indexOf('year'),note=cols.indexOf('note'),summary=cols.indexOf('summary')
 if(!keys.length||note<0)throw Error('Include doi or paper_link, plus a note column.')
 const records=new Map(),annotations=[]
 for(const [i,row] of rows.entries()){
   const ids=keys.map(k=>{
     const v=row[k].trim()
     const stripped=v.replace(/ \(journal article id [a-z0-9_-]+\)$/i,'')
     if(stripped!==v)annotations.push(i+2)
     try{return identify(stripped)}catch{throw Error('Invalid DOI at record '+(i+2)+' including the header.')}
   })
   if(new Set(ids).size!==1||records.has(ids[0]))throw Error('Duplicate or conflicting DOI at record '+(i+2)+' including the header.')
   records.set(ids[0],{...(year>=0?{year:row[year].trim()}:{}),note:row[note].trim(),summary:summary<0?null:row[summary].trim()})
 }
 return {records,annotations,hasYear:year>=0,hasSummary:summary>=0}
}
export function compareRegisters(earlier,later){
 const changes=[],summaries=earlier.hasSummary&&later.hasSummary
 for(const doi of new Set([...earlier.records.keys(),...later.records.keys()])){
   const a=earlier.records.get(doi),b=later.records.get(doi)
   const flags=[]
   if(!a)flags.push('New entry')
   else if(!b)flags.push('Absent from later file')
   else{
     if(a.note!==b.note)flags.push(!a.note?'Note added':!b.note?'Note removed':'Note revised')
     if(summaries&&a.summary!==b.summary)flags.push('Summary revised')
   }
   if(flags.length)changes.push({doi,flags,a,b})
 }
 return {changes,summaries}
}

export function mentions(snapshot,mode='all'){
 if(!snapshot.hasSummary||!snapshot.hasYear)return null
 const bins=new Map(),mixed=[],explicit=[]
 let excluded=0
 for(const [doi,r]of snapshot.records){
  if(mode==='unnoted'&&r.note||mode==='regrets'&&/blacklight regrets the error/i.test(r.note)){excluded++;continue}
  const year=/^(?:19|20)\d{2}$/.test(r.year)?(+r.year<=2022?'Through 2022':r.year):'Unknown'
  if(!bins.has(year))bins.set(year,{year,total:0,python:0,matlab:0,both:0,rng:0,missing:0,seed42:0})
  const b=bins.get(year);b.total++
  if(!r.summary){b.missing++;continue}
  const py=/python|numpy/i.test(r.summary),mat=/matlab/i.test(r.summary)
  if(py)b.python++
  if(mat)b.matlab++
  if(py&&mat){b.both++;mixed.push(doi)}
  if(/default_rng/i.test(r.summary))b.rng++
  if(/\bseed\s*(?:[=:(]\s*)?42\b(?!\.\d)/i.test(r.summary)){b.seed42++;explicit.push(doi)}
 }
 const rank=y=>y==='Through 2022'?0:y==='Unknown'?9999:+y
 return {bins:Array.from(bins.values()).sort((a,b)=>rank(a.year)-rank(b.year)),mixed,explicit,excluded}
}
