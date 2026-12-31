const clean=x=>x?.textContent?.trim().replace(/\s+/g,' ')||''
export function targetKey(value,type){
 if(type&&/^\d/.test(value))value=(type==='fig'?'Figure ':'Table ')+value
 const m=value.normalize('NFKC').trim().match(/^(?:(extended(?: data)?|supplement(?:ary|al)?)\s+)?(fig(?:ure)?|table)\.?\s*(s?)(\d+)(?:\s*\(?[a-z]\)?(?:\s*[,–—-]\s*[a-z])*)?\s*[.:]?$/i)
 if(!m)return null
 return [m[1]?.toLowerCase().startsWith('ext')?'extended':m[1]||m[3]?'supplement':'main',m[2][0].toLowerCase()==='f'?'figure':'table',Number(m[4])]
}
export function inspectTargets(article){
 const ids=new Map()
 for(const el of article.querySelectorAll('[id]')){
   if(el.closest('sub-article,response'))continue
   ids.set(el.id,ids.has(el.id)?null:el)
 }
 const rows=[]
 for(const x of article.querySelectorAll('body xref[ref-type="fig"],body xref[ref-type="table"]')){
   if(x.closest('sub-article,response'))continue
   const marker=clean(x),rid=(x.getAttribute('rid')||'').trim()
   const node=ids.get(rid),label=clean(node?.querySelector(':scope > label'))
   const a=targetKey(marker,x.getAttribute("ref-type")),b=targetKey(label,node?.localName)
   const type=x.getAttribute('ref-type')==='fig'?'fig':'table-wrap'
   const status=!rid?'No target ID':/\s/.test(rid)?'Multiple targets':node===null?'Duplicate ID':!node?'Missing target':
     node.localName!==type?'Check target type':!a||!b?'Unparsed':
     a[1]!==b[1]||a[2]!==b[2]?'Number or type differs':/^\d/.test(marker)&&b[0]!=='main'?'Unparsed':a[0]!==b[0]?'Check series':'Same label'
   rows.push({marker,rid,label,status,section:clean(x.closest('sec')?.querySelector(':scope > title')).slice(0,120)})
 }
 return rows
}
export function showTargets(article,root){
 const rows=inspectTargets(article)
 const add=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;root.append(el);return el}
 const same=rows.filter(r=>r.status==='Same label').length
 const skipped=rows.filter(r=>['Multiple targets','Unparsed'].includes(r.status)).length
 const check=rows.length-same-skipped
 add('h3','Figure and table links')
 add('p',rows.length+' body markers · '+same+' agree · '+check+' to inspect · '+skipped+' unresolved')
 if(!rows.length)return
 add('p','Checks numbered labels only. Ranges, shorthand and compound labels may be skipped. Compare the publisher PDF before attributing a link error to the authors.')
 for(const r of rows.filter(r=>!['Multiple targets','Unparsed','Same label'].includes(r.status)).slice(0,25))
   add('p',[r.status,r.section,(r.marker||'Empty label')+' → '+(r.label||'Unlabeled')+' ('+r.rid+')'].filter(Boolean).join(' · '))
 if(check>25)add('p','Showing the first 25. Export to see every marker.')
 add('button','Save all figure and table links').onclick=()=>{
   const a=document.createElement('a')
   a.download='article-links.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify({same,check,skipped,rows},null,2)],{type:'application/json'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
