// Match only structured evidence. Never treat a title or surname alone as a verified study identity.
const clean=x=>x?.textContent?.trim()?.replace(/\s+/g,' ')||''
const norm=x=>x.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ')
const surname=x=>norm(x).replace(/[,\s]+et al\.?\s*$/i,'').replace(/[.,]$/,'')
const year=x=>/^(?:18|19|20)\d{2}$/.test(x.trim())?x.trim():''
export function readArticle(xml,onArticle){
 if(!xml||xml.length>10000000||/<!ENTITY\s|<!DOCTYPE[^>]*\[/i.test(xml))
   throw Error('Use a JATS article under 10 MB without custom entities.')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 const article=doc.querySelector('article')
 if(doc.querySelector('parsererror')||!article||doc.querySelectorAll('article').length!==1)
   throw Error('Choose a single well-formed article in JATS XML.')
 onArticle?.(article)
 const refs=[...article.querySelectorAll('ref-list ref')].filter(x=>!x.closest('sub-article')).map(r=>({
    id:r.id,title:clean(r.querySelector('article-title')),printed:clean(r.querySelector('label')),
    doi:clean(r.querySelector('pub-id[pub-id-type="doi"]')),author:clean(r.querySelector('person-group[person-group-type="author"] surname')||r.querySelector('surname')||r.querySelector('collab')),
    year:clean(r.querySelector('year')),label:clean(r.querySelector('label'))||r.id
 }))
 if(!refs.length)throw Error('No structured bibliography found.')
 const tables=[]
 for(const wrap of article.querySelectorAll('table-wrap')){
   if(wrap.closest('sub-article'))continue
   const table=wrap.querySelector('table')
   if(!table||table.querySelector('table')||[...table.querySelectorAll('[rowspan],[colspan]')].some(n=>Number(n.getAttribute('rowspan')||1)!==1||Number(n.getAttribute('colspan')||1)!==1))continue
   const headings=[...table.querySelectorAll('thead > tr')]
   const lines=[...table.querySelectorAll('tbody > tr')]
   if(headings.length!==1||!lines.length||lines.length>5000)continue
   const headers=[...headings[0].children].map(clean)
   if(!headers.length||headers.length>150||lines.some(r=>r.children.length!==headers.length))continue
   const rows=lines.map(r=>({
     values:[...r.children].map(cell=>{
       const node=cell.cloneNode(true)
       for(const x of node.querySelectorAll('xref'))x.remove()
       return clean(node)
     }),
     labels:[...r.querySelectorAll('xref[ref-type="bibr"]')].map(clean),
     ids:[...r.querySelectorAll('xref[ref-type="bibr"]')].flatMap(x=>(x.getAttribute('rid')||'').split(/\s+/).filter(Boolean))
   }))
   tables.push({name:clean(wrap.querySelector('label'))||wrap.id||'Table '+(tables.length+1),headers,rows})
 }
 if(!tables.length)throw Error('No rectangular table with one header row and a table body found. Image tables and merged cells need manual review.')
 return {refs,tables}
}

export function compareTable(table,refs,{author,when,category}){
 if(author===when)throw Error('Select separate surname and publication year columns.')
 const byKey=new Map(),byId=new Map()
 let usable=0
 for(const ref of refs){
   if(ref.id)byId.set(ref.id,byId.has(ref.id)?null:ref)
   const first=surname(ref.author),date=year(ref.year)
   if(!first||!date)continue
   const key=JSON.stringify([first,date])
   if(!byKey.has(key))byKey.set(key,[])
   byKey.get(key).push(ref)
   usable++
 }
 const totals=new Map()
 const results=table.rows.map(({values,ids},i)=>{
   const key=values[category]||''
   totals.set(key,(totals.get(key)||0)+1)
   const first=surname(values[author]),date=year(values[when])
   const possible=first&&date?byKey.get(JSON.stringify([first,date]))||[]:[]
   const unique=[...new Set(ids)]
   const linked=unique.map(id=>byId.get(id)).filter(Boolean)
   let decision='No author-year match'
   if(!first||!date||!usable)decision='Insufficient metadata'
   if(possible.length)decision=possible.length>1?'Multiple candidates':'Author-year candidate'
   if(unique.length){
    if(linked.length!==unique.length)decision='Unresolved marker'
    else if(unique.length>1)decision='Multiple markers'
    else if(!first||!date||!linked[0].author||!year(linked[0].year))decision='Marker only'
    else decision=possible.includes(linked[0])?'Marker and author-year agree':'Check marker conflict'
   }
   return {row:i+1,author:values[author],year:values[when],decision,
    candidates:possible.map(x=>x.label),markers:unique}
 })
 return {results,usable,refCount:refs.length,totals:[...totals.entries()]}
}
