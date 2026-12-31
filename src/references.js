const doi=v=>String(v||'').trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i,'').toLowerCase()
const title=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function idsMatch(source,ids){
 let positive=false,known=false
 for(const [type,id] of ids){
  if(!id)continue
  const key=type.toLowerCase()
  if(key!=='doi' && key!=='pmid')continue
  known=true
  const wanted=key==='doi'?doi(source.doi):String(source.id||'')
  if(!wanted)continue
  if(wanted!==(key==='doi'?doi(id):String(id).trim()))return 'conflict'
  positive=true
 }
 return positive?'identifier':known?'unconfirmed':''
}

export function referenceMatch(source,ids,articleTitle){
 const match=idsMatch(source,ids)
 if(match==='identifier')return match
 if(match)return ''
 const t=title(source.title)
 return t.length>26 && t===title(articleTitle)?'title only':''
}
function pubIds(parent,element,attr){
 return Array.from(parent.querySelectorAll(element),p=>[p.getAttribute(attr)||'',p.textContent.trim()])
}
const text=node=>node?.textContent?.trim()||''
const label=ref=>text(ref.querySelector('label')).replace(/^[[(]|[.)\]]+$/g,'')
const tokens=node=>(node.getAttribute('rid')||'').trim().split(/\s+/).filter(Boolean)
const range=/^(?:\[|\()?\s*(\d+)\s*[-–—−]\s*(\d+)\s*[\])]?$/
function rangeHit(x,n,byId){
 if(!/^\d+$/.test(n))return false
 const next=x.nextElementSibling
 const dash=x.nextSibling
 let ends=tokens(x)
 let display=text(x)
 if(next?.matches('xref[ref-type="bibr"]')&&dash?.nodeType===3&&dash.nextSibling===next&&/^[-–—−]$/.test(text(dash))){
  ends=ends.concat(tokens(next));display+='-'+text(next)
 }
 const bounds=range.exec(display)
 if(!bounds||!ends.length||ends.length>2)return false
 const [_,lo,hi]=bounds
 if(ends.length===1){
   if(+hi-+lo>100||+hi<=+lo||!(+lo<+n&&+n<=+hi))return false
   if(!byId.has(ends[0])||label(byId.get(ends[0]))!==lo)return false
   const numbers=[...byId.values()].map(label)
   const start=numbers.indexOf(lo)
   for(let i=0;i<=+hi-+lo;i++){
     if(numbers[start+i]!==String(+lo+i)||numbers.indexOf(numbers[start+i])!==numbers.lastIndexOf(numbers[start+i]))return false
   }
   return true
 }
 const a=byId.get(ends[0]),b=byId.get(ends[1])
 return !!a && !!b && label(a)===lo && label(b)===hi && +lo<+n && +n<+hi
}
function referenceIds(r){
 const ids=pubIds(r,'pub-id','pub-id-type')
 for(const el of r.querySelectorAll('ext-link[ext-link-type]')){
   const kind=el.getAttribute('ext-link-type').toLowerCase()
   const href=el.getAttributeNS('http://www.w3.org/1999/xlink','href')||el.getAttribute('href')||text(el)
   if(kind==='pmid')ids.push([kind,href.replace(/^https?:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/|www\.ncbi\.nlm\.nih\.gov\/pubmed\/)(\d+)\/?$/i,'$1')])
   if(kind==='doi')ids.push([kind,href])
 }
 return ids
}
// Limit grouping to bibliography markers with literal punctuation between them.
// A shared paragraph can contain separate observations by different authors.
function markerKind(x,p,markers){
 if(tokens(x).length>1||range.test(text(x)))return 'multiple references in one marker'
 const nearby=Array.from(p.querySelectorAll('xref[rid]')).filter(el=>markers.has(el))
 const i=nearby.indexOf(x)
 for(const y of [nearby[i-1],nearby[i+1]]){
   if(!y||x.parentNode!==y.parentNode)continue
   let gap=''
   const [start,end]=y===nearby[i-1]?[y,x]:[x,y]
   let n=start.nextSibling
   while(n&&n!==end&&n.nodeType===3){gap+=n.textContent;n=n.nextSibling}
   if(n===end&&/^\s*[,;–—−-]?\s*$/.test(gap))return 'adjacent citation markers'
 }
 return nearby.length>1?'other citation markers in passage':'direct marker'
}
export function findContexts(doc,source,citing){
 if(doc.querySelector('parsererror'))throw Error('Invalid PMC XML.')
 const article=doc.querySelector('article')
 if(!article)throw Error('Missing PMC article.')
 const head=article.querySelector('front article-meta')
 const ids=head?pubIds(head,'article-id','pub-id-type'):[]
 const pmcs=ids.filter(([k])=>['pmc','pmcid'].includes(k)).map(([,v])=>v.replace(/^PMC/i,''))
 const identity=idsMatch(citing,ids)
 if(identity==='conflict'||pmcs.some(v=>v!==citing.pmc.slice(3))||(!pmcs.length&&identity!=='identifier'))
   throw Error('PMC article identity could not be verified.')
 const refs=[...article.querySelectorAll('ref-list ref[id]')].filter(r=>r.closest('article,sub-article')===article)
 const byId=new Map(refs.map(r=>[r.id,r]))
 if(byId.size!==refs.length)throw Error('Duplicate PMC reference identifiers.')
 // Some publishers use ref-type="ref" or no type. Require an actual bibliography target.
 const xrefs=[...article.querySelectorAll('body xref[rid], back app xref[rid], floats-group table-wrap xref[rid], floats-group fig xref[rid]')].filter(x=>
   x.closest('article,sub-article')===article && !x.closest('ref-list') &&
   ['bibr','ref',null].includes(x.getAttribute('ref-type')) && tokens(x).some(id=>byId.has(id)))
 const markers=new Set(xrefs)
 const out=new Set(), conflicts=[]
 let listed=false
 for(const r of refs){
   const links=referenceIds(r)
   const method=referenceMatch(source,links,text(r.querySelector('article-title')))
   if(!method&&idsMatch(source,links)==='conflict'&&links.some(pair=>idsMatch(source,[pair])==='identifier')){
     conflicts.push(label(r)||r.id)
   }
   if(!method)continue
   listed=true
   const n=label(r)
   for(const x of xrefs){
     const ids=tokens(x)
     const direct=ids.includes(r.id)
     if(!direct&&!rangeHit(x,n,byId))continue
     const p=x.closest('tr')||x.closest('p,caption')||x.parentNode
     const item=p.closest('table-wrap,fig')
     const section=(item&&(text(item.querySelector(':scope > label'))||'Table or figure'))||text(p.closest('sec')?.querySelector(':scope > title'))||(p.closest('app')?'Appendix':'Body')
     const kind=direct?markerKind(x,p,markers):'inferred range'
     out.add('Ref. '+(n||r.id)+' · '+method+' · '+kind+' · '+section+' — '+text(p).replace(/\s+/g,' '))
   }
 }
 if(!out.size&&conflicts.length)throw Error('Conflicting identifiers in reference '+conflicts.join(', ')+'. Check the DOI and PMID separately. This remains unresolved.')
 if(!out.size&&listed)throw Error('Reference listed but no supported marker found. This remains unresolved.')
 if(!out.size)throw Error('No matched passage in the available XML. This remains unresolved.')
 return [...out]
}
