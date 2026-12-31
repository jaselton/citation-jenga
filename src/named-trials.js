// Intentionally small vocabulary. An unfamiliar trial never implies a mismatch.
export const trials='ICARIA IKEMA DREAMM-2 DREAMM-3 DREAMM-7 DREAMM-8 POLLUX CANDOR CASSIOPEIA APOLLO GRIFFIN ALCYONE ENDEAVOR MAIA ELOQUENT-2 ELOQUENT-3 BOSTON CANOVA CASTOR ASPIRE BELLINI OPTIMISMM PERSEUS IMROZ AURIGA GMMG-HD7 CARTITUDE-1 CARTITUDE-2 CARTITUDE-4 KarMMa-2 KarMMa-3 SIRIUS TOURMALINE-MM1 TOURMALINE-MM2 TOURMALINE-MM3 TOURMALINE-MM4'.split(' ')
const rx=new RegExp('(?<![\\w-])('+trials.join('|')+')(?:-?MM)?(?![\\w-])','g')
export const trialNames=s=>[...new Set([...s.replace(/—(?=[A-Za-z])/g,' ').replace(/[–—‐‑−]/g,'-').replace(/\bBellini(?=\s+trial\b)/gi,'BELLINI').matchAll(rx)].map(m=>m[1]))]
export function namedTrials(doc){
 const refs=new Map(),out={same:0,group:0,multiple:0,noTitleMatch:0,flags:[]}
 for(const r of doc.querySelectorAll('ref-list ref[id]')){
  if(r.closest('sub-article'))continue
  const titles=Array.from(r.querySelectorAll('article-title'),x=>x.textContent).join(' ')
  refs.set(r.id,refs.has(r.id)?null:{names:trialNames(titles),label:r.querySelector('label')?.textContent.trim().replace(/\.$/,'')||r.id})
 }
 for(const p of doc.querySelectorAll('body p')){
  if(p.closest('sub-article,ref-list,table-wrap,fig,caption')||p.querySelector('table-wrap,fig,p'))continue
  const full=p.textContent
  if(!trialNames(full).length)continue
  const walker=doc.createTreeWalker(p,5)
  let offset=0,node
  while((node=walker.nextNode())){
   if(node.nodeType===3){offset+=node.length;continue}
   if(node.localName!=='xref'||node.getAttribute('ref-type')!=='bibr')continue
   const left=full.slice(Math.max(0,offset-650),offset).trimEnd()
   const right=full.slice(offset+node.textContent.length,offset+node.textContent.length+24)
   const clause=left.replace(/\b(?:vs|e\.g|i\.e|al)\./gi,' ').replace(/[.\s[(]+$/g,'').split(/[.!?;](?:\s*\d{1,3}(?:[-–,]\d{1,3})*)?\s+/).pop()
   const names=trialNames(clause)
   if(!names.length||!trialNames(clause.slice(-220)).length)continue
   if(names.length!==1||/\bCARTITUDE(?!-)\b/.test(clause)&&!names[0].startsWith('CARTITUDE-')){out.multiple++;continue}
   const anchor=node.getAttribute('rid')?.trim(),ref=refs.get(anchor)
   if(!ref||!/^\s*\[?\d+\]?\s*$/.test(node.textContent)||/\d\s*[,–—−-]\s*$/.test(left)||/^\s*[,–—−-]\s*\[?\d/.test(right)){out.group++;continue}
   if(!ref.names.length){out.noTitleMatch++;continue}
   if(ref.names.includes(names[0])){out.same++;continue}
   out.flags.push({trial:names[0],titleTrials:ref.names,anchor,label:ref.label,marker:node.textContent.trim(),section:p.closest('sec')?.id||''})
  }
 }
 return out
}
