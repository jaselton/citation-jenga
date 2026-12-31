// Check explicit numbers within a single cross-reference. Do not infer range interiors.
export function listed(text){
 const s=text.normalize('NFKC').replace(/[()\[\]]/g,'').trim()
 if(!/^\d{1,5}(?:(?:\s*[,;]\s*|\s+)\d{1,5})*$/.test(s))return []
 const values=s.split(/[\s,;]+/).map(Number)
 return values.length<=50&&values.every(n=>n>0)?[...new Set(values)]:[]
}
export function markerCheck(doc){
 const byId=new Map(),byLabel=new Map()
 const report={checked:0,unparsed:0,ambiguous:0,flags:[]}
 for(const ref of doc.querySelectorAll('ref-list ref[id]')){
  if(ref.closest('sub-article'))continue
  const label=ref.querySelector('label')?.textContent.trim().replace(/\.$/,'')||''
  const numbers=listed(label)
  if(numbers.length!==1)continue
  const n=numbers[0]
  byId.set(ref.id,byId.has(ref.id)?null:n)
  byLabel.set(n,byLabel.has(n)?null:ref.id)
 }
 for(const link of doc.querySelectorAll('body xref[ref-type="bibr"],body xref[ref-type="ref"]')){
  if(link.closest('sub-article,ref-list'))continue
  const visible=listed(link.textContent)
  if(!visible.length){report.unparsed++;continue}
  const targets=(link.getAttribute('rid')||'').trim().split(/\s+/).map(id=>byId.get(id))
  if(targets.some(n=>!n)||visible.some(n=>!byLabel.get(n))){report.ambiguous++;continue}
  report.checked++
  const unlinked=visible.filter(n=>!targets.includes(n))
  const unexpected=targets.filter(n=>!visible.includes(n))
  if(!unlinked.length&&!unexpected.length)continue
  report.flags.push({visible,targets,unlinked,unexpected,anchor:link.closest('[id]')?.id||''})
 }
 return report
}
