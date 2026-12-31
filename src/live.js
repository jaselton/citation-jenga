import {epKey,matchSource,validatePage} from './page-index.js'
import {findContexts} from './references.js'
const api='https://www.ebi.ac.uk/europepmc/webservices/rest/',oa='https://api.openalex.org/works/',enc=encodeURIComponent
export function parse(raw){
 let v=raw.trim().replace(/^https?:\/\/(?:www\.)?pubmed.ncbi.nlm.nih.gov\/(\d+)\/?(?:[?#].*)?$/i,'$1').replace(/^https?:\/\/(?:www\.)?ncbi.nlm.nih.gov\/pubmed\/(\d+)\/?$/i,'$1').replace(/^pmid\s*:?\s*/i,'').replace(/^(?:doi\s*:\s*|https?:\/\/(?:dx\.)?doi.org\/)/i,'')
 try{v=decodeURIComponent(v)}catch{}
 if(!/^(?:[1-9]\d{0,8}|10\.\d{4,9}\/[^\s"<>]+)$/i.test(v))throw Error('Enter a DOI or numeric PubMed ID. ')
 return v.toLowerCase()
}
async function get(u,xml=false){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000)
 try{const r=await fetch(u,{signal:controller.signal,credentials:'omit'});if(!r.ok)throw Error('Index returned '+r.status);return await (xml?r.text():r.json())}finally{clearTimeout(timer)}
}
const ep=x=>({id:x.pmid||(x.source==='MED'?x.id:''),pmc:x.pmcid||(/^(PMC\d+)$/.test(x.id)?x.id:''),doi:x.doi||'',name:x.authorString?.split(',')[0]||x.journalTitle||'Paper',year:x.pubYear||'',title:x.title||'Untitled record',key:x.source+'/'+x.id})
function ox(x){return {id:x.ids?.pmid?.split('/').pop()||'',doi:x.doi?.replace(/^https?:\/\/doi.org\//,'')||'',title:x.title||'Untitled record',name:x.authorships?.[0]?.author?.display_name||'Paper',year:x.publication_year,key:x.id.split('/').pop()}}
const search=async q=>(await get(api+'search?format=json&pageSize=5&query='+enc(q))).resultList.result
export async function resolve(v){
 let numeric=/^\d+$/.test(v)
 try{
  let hits=await search(numeric?'EXT_ID:'+v+' AND SRC:MED':'DOI:"'+v+'"')
  let x=hits.find(y=>numeric?y.id===v:y.doi?.toLowerCase()===v)
  if(x)return ep(x)
 }catch{}
 try{
  const result=ox(await get(oa+(numeric?'pmid:'+v:'https://doi.org/'+enc(v))))
  if(matchSource(v,result))return result
 }catch{}
 if(!numeric)try{
  let x=(await get('https://api.crossref.org/works/'+enc(v))).message
  if(!matchSource(v,{doi:x.DOI}))throw Error('DOI mismatch')
  return {title:x.title?.[0]||v,doi:v,name:x.author?.[0]?.family||'Paper',year:x.issued?.['date-parts']?.[0]?.[0]}
 }catch{}
 throw Error('No matching record could be retrieved. Check the identifier and connection. ')
}
export async function citations(s,page=1,provider=''){
 const key=epKey(s)
 if(key&&provider!=='OpenAlex')try{
   const size=240
   const x=await get(api+key+'/citations?format=json&pageSize='+size+'&page='+page)
   const q=x.request
   if(q?.source+'/'+q?.id!==key||q.offSet!==page-1||q.pageSize!==size)throw Error('Unexpected source or page returned.')
   const rows=x.citationList?.citation||[]
   if(rows.some(r=>!r.source||!r.id))throw Error('Missing citation identifiers.')
   const list=rows.map(ep)
   return {list,total:x.hitCount,index:'Europe PMC',pageInfo:validatePage(list,x.hitCount,page,size)}
 }catch(e){if(provider)throw e}
 try{
  let work=s.key
  if(!/^W\d+$/.test(work)){
   const record=ox(await get(oa+(s.doi?'https://doi.org/'+enc(s.doi):'pmid:'+s.id)))
   if(!matchSource(s.doi||s.id,record)||s.id&&record.id&&s.id!==record.id)throw Error('Wrong OpenAlex work.')
   work=record.key
  }
  if(!/^W\d+$/.test(work)||page>100)throw Error('Page unavailable in the OpenAlex window.')
  const x=await get(oa.slice(0,-1)+'?filter=cites:'+work+'&per_page=100&page='+page+'&select=id,ids,title,doi,authorships,publication_year')
  if(x.meta.page!==page)throw Error('Wrong page.')
  const list=x.results.map(ox)
  return {list,total:x.meta.count,index:'OpenAlex',pageInfo:validatePage(list,x.meta.count,page,100)}
 }catch(e){if(provider)throw e;return {list:[],total:null,index:'Citation index unavailable'}}
}
export async function contexts(s,a){
 if(!a.pmc&&(a.id||a.doi)){
   const hits=await search(a.id?'EXT_ID:'+a.id+' AND SRC:MED':'DOI:"'+a.doi+'"')
   const candidates=hits.filter(x=>x.pmcid&&(!a.id||x.source==='MED'&&x.id===a.id)&&(!a.doi||!x.doi&&a.id||x.doi?.toLowerCase()===a.doi.toLowerCase()))
   if(candidates.length===1)a.pmc=candidates[0].pmcid
 }
 if(!/^PMC\d+$/.test(a.pmc))throw Error('No PMC copy located. Inspect the publisher text.')
 let xml
 try{xml=await get(api+a.pmc+'/fullTextXML',true)}
 catch{xml=await get('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&retmode=xml&id='+a.pmc.slice(3),true)}
 return findContexts(new DOMParser().parseFromString(xml,'application/xml'),s,a)
}
export async function openPapers(s,list){
 if(!s.id)return []
 let x=await get(api+'search?query='+enc('CITES:'+s.id+'_MED AND OPEN_ACCESS:Y')+'&format=json&pageSize=1000')
 const available=new Map(x.resultList.result.filter(r=>r.pmcid&&r.source==='MED').map(r=>[r.id,r.pmcid]))
 for(let a of list)if(!a.pmc&&available.has(a.id))a.pmc=available.get(a.id)
 return list.filter(a=>a.pmc&&!a.fixed).sort((a,b)=>Number(/meta.analysis|systematic review/i.test(b.title))-Number(/meta.analysis|systematic review/i.test(a.title)))
}
