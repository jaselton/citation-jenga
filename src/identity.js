import {describe,refresh} from './notices.js'
export function normalizePair(id,doi){
 id=id.trim().replace(/^(?:PMID\s*:?\s*|https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/)/i,'').replace(/\/$/,'')
 doi=doi.trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i,'').toLowerCase()
 if(!/^[1-9]\d{0,8}$/.test(id)||!/^10\.\d{4,9}\/[^\s"<>\\]+$/.test(doi)||doi.length>255)throw Error('Enter a numeric PubMed ID and a DOI.')
 return {id,doi}
}
export function comparePair(pair,left,right){
 const same=(v,d)=>v?.trim().toLowerCase()===d
 const valid=r=>r?.source==='MED'&&/^[1-9]\d{0,8}$/.test(r.id)
 if(!valid(left)||!valid(right)||left.id!==pair.id||!same(right.doi,pair.doi))return 'unresolved'
 if(left.id===right.id)return same(left.doi,pair.doi)?'match':'unresolved'
 const link=(a,b)=>describe(a).links.find(([id])=>id===b.id)?.[1]?.toLowerCase()
 const a=link(left,right),b=link(right,left)
 const reciprocal={'erratum for':'erratum in','retraction of':'retraction in','expression of concern for':'expression of concern in','corrected and republished from':'corrected and republished in'}
 if((a&&reciprocal[a]===b&&b)||(b&&reciprocal[b]===a&&a))return 'related'
 return 'different'
}
export async function resolvePair(pair,signal){
 const results=await Promise.allSettled([refresh({id:pair.id},signal),refresh({doi:pair.doi},signal)])
 return results.map(r=>r.status==='fulfilled'?r.value:null)
}
export function fromArticle(xml){
 if(/<!ENTITY\s/i.test(xml)||/<!DOCTYPE[^>]*\[/i.test(xml))throw Error('Use a JATS file without custom entities.')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror')||doc.documentElement.localName!=='article')throw Error('Expected a single JATS article.')
 let skipped=0
 const rows=[]
 for(const r of doc.querySelectorAll('ref-list ref')){
  if(r.closest('article,sub-article')!==doc.documentElement)continue
  const values=k=>Array.from(r.querySelectorAll('pub-id[pub-id-type="'+k+'"]'),el=>el.textContent.trim())
  const a=values('pmid'),b=values('doi')
  if(a.length!==1||b.length!==1){skipped++;continue}
  try{rows.push({...normalizePair(a[0],b[0]),label:r.querySelector('label')?.textContent||r.id||'Unnumbered',title:r.querySelector('article-title')?.textContent||''})}
  catch{skipped++}
 }
 return {rows,skipped}
}
