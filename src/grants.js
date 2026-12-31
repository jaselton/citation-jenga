// RePORTER associates publications with core projects. An application ID is not
// an allocation of that award's cost to the publication or its authors.
export function grantsFor(data,id){
 return /^\d+$/.test(id)&&Object.hasOwn(data.links,id)?data.links[id]:null
}
export function projectOverlap(data,source,list){
 const direct=grantsFor(data,source.id)
 const cores=new Set((direct||[]).map(x=>x.core))
 const checked=new Set(),linked=new Set(),shared=new Map()
 for(const [i,row] of list.entries()){
   const hits=grantsFor(data,row.id)
   if(!hits||row.id===source.id)continue
   checked.add(row.id)
   if(hits.length)linked.add(row.id)
   const matches=[...new Set(hits.map(x=>x.core).filter(x=>cores.has(x)))]
   if(matches.length&&!shared.has(row.id))shared.set(row.id,{id:row.id,i,cores:matches})
 }
 return {awardHistory:source.id===history.pmid?history:undefined,checked:data.checked,pmid:source.id,sourceLinks:direct,reviewed:checked.size,
   linked:linked.size,shared:[...shared.values()]}
}
function el(type,txt,cls){
 const e=document.createElement(type)
 if(txt!==undefined)e.textContent=txt
 if(cls)e.className=cls
 return e
}
export function mountGrants(root,data,source,list,onSelect){
 root.replaceChildren();root.open=false
 const info=projectOverlap(data,source,list)
 const links=info.sourceLinks
 root.hidden=!links
 if(!links)return
 root.append(el('summary','NIH RePORTER · '+links.length+' project '+(links.length===1?'link':'links')))
 root.append(el('p','Snapshot '+info.checked+'. A publication link does not tell us how much funding went to the paper, or whether the project supported a specific finding.','sub'))
 if(!links.length){
   root.append(el('p','No link returned for this PMID. Other funding or missing index links are possible.'))
   return
 }
 for(const link of links){
   const project=data.projects[link.application]
   const a=el('a',link.core+' ↗')
   a.href='https://reporter.nih.gov/project-details/'+link.application
   a.target='_blank';a.rel='noreferrer'
   root.append(a)
   if(!project){root.append(el('p','Award detail unavailable.'));continue}
   root.append(el('p',project.project_title))
   const years=(start,end)=>(start||'unknown')+' to '+(end||'unknown')
   root.append(el('div','Project · '+years(project.project_start_date,project.project_end_date),'sub'))
   root.append(el('div','Returned budget period · '+years(project.budget_start,project.budget_end),'sub'))
   if(Number(project.budget_start?.slice(0,4))>Number(source.year)&&source.year)
     root.append(el('p','This budget period began after publication. A project can span many award years.','callout'))
   root.append(el('hr'))
 }
 if(info.awardHistory)renderHistory(root)
 if(info.reviewed){
   root.append(el('h3',info.shared.length+' citing papers share a project number'))
   root.append(el('p',info.linked+' of '+info.reviewed+' checked citing PMIDs have at least one project link. Shared funding alone says nothing about reliance on a finding.','sub'))
   for(const item of info.shared){
    const r=list[item.i],b=el('button',(r.name||'PMID '+item.id)+' '+(r.year||'')+' · '+item.cores.join(', ')+' ↓','auditrow')
    b.onclick=()=>onSelect(item.i);root.append(b)
   }
 }
}

import history from '../cases/award-history.json' with {type:'json'}
export function awardWindow(rows,publication,retraction){
 const result={before:0,between:0,after:0,unknown:0,overlap:0}
 const valid=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v)
 if(!valid(publication)||!valid(retraction)||publication>=retraction)throw Error('Check date order.')
 for(const {notice,start,end} of rows){
   if(!valid(notice)||notice===publication||notice===retraction)result.unknown++
   else if(notice<publication)result.before++
   else if(notice<retraction)result.between++
   else result.after++
   if(valid(start)&&valid(end)&&start<=retraction&&end>=retraction)result.overlap++
 }
 return result
}
function renderHistory(root){
 const section=el('details')
 section.id='award-history'
 section.append(el('summary','Did a new award follow the retraction?'))
 section.append(el('p','No later parent award notice appears in either project’s FY 2010–2026 records. One budget was still open. A budget end date is separate from an award decision.'))
 section.append(el('p','First publication '+history.published+' · Retraction '+history.retracted+' · MED also lists '+history.unresolved+' without a clear institute code. That entry remains unmatched.','sub'))
 for(const project of history.projects){
   const counts=awardWindow(project.parents,history.published,history.retracted)
   const d=el('details')
   d.append(el('summary',project.core+' · '+project.parents.length+' parent records'))
   d.append(el('p',counts.before+' notices before publication · '+counts.between+' between publication and retraction · '+counts.after+' later · '+counts.unknown+' unclear or same day'))
   d.append(el('p',counts.overlap+' budget periods include the retraction date. '+project.components+' component records excluded. Checked '+project.checked+'.','sub'))
   for(const p of project.parents){
     const a=el('a',p.number+' ↗')
     a.href='https://reporter.nih.gov/project-details/'+p.application
     a.target='_blank';a.rel='noreferrer'
     const row=el('p');row.append(a,el('br'),'Notice '+(p.notice||'unknown')+' · Budget '+(p.start||'?')+' to '+(p.end||'?'));d.append(row)
   }
   section.append(d)
   if(project.abstracts){
     const s=project.abstracts
     section.append(el('p',project.core+' · FY 2015–2026 · '+s.available+' of '+s.rows+' parent and component abstracts available, '+s.distinct+' distinct texts. '+s.hits.length+' records matched the search. The full application and review are outside this check.'))
     section.append(el('p','Search patterns · '+s.terms.join(', '),'sub'))
   }
 }
 root.append(section)
}
