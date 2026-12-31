// A project number, fiscal year and core identify a parent/subproject family.
// Sum only parents with unambiguous identifiers. Preserve incomplete families.
export function awardSummary(data){
 const rows=data?.results
 if(!Array.isArray(rows)||!rows.length||rows.length!==data.meta?.total||data.meta.offset!==0)throw Error('Use one complete RePORTER response with all pages and a nonempty results array.')
 const seen=new Set(),sets=new Map()
 for(const r of rows){
  const {appl_id:id,core_project_num:core,project_num:project,fiscal_year:year,award_amount:amount,subproject_id:sub}=r
  if(!Number.isSafeInteger(id)||id<1||seen.has(id))throw Error('Missing or duplicate application ID. Check page boundaries.')
  seen.add(id)
  if(typeof core!=='string'||!core||typeof project!=='string'||!project||!Number.isInteger(year)||year<1985||year>2100)throw Error('Missing or invalid year or project identifier.')
  if(sub!==null&&!/^\d+$/.test(String(sub)))throw Error('Subproject ID must be a number or explicit null for a parent.')
  if(amount!==null&&!Number.isSafeInteger(amount))throw Error('Use whole-dollar amounts or an explicit null for missing values.')
  const key=JSON.stringify([core,project,year])
  if(!sets.has(key))sets.set(key,{core,project,year,parents:[],children:[]})
  const box=sets.get(key)
  if(sub!==null&&box.children.some(x=>x.sub===String(sub)))throw Error('Duplicate subproject in the same award year.')
  box[sub===null?'parents':'children'].push({id,amount,sub:sub===null?null:String(sub)})
 }
 function amount(rows){
  if(!rows.length||rows.some(r=>r.amount===null))return null
  const n=rows.reduce((sum,v)=>sum+v.amount,0)
  if(!Number.isSafeInteger(n))throw Error('Combined amount outside supported range.')
  return n
 }
 const families=[...sets.values()].sort((a,b)=>a.year-b.year||a.project.localeCompare(b.project))
 for(const f of families){
  f.parent=f.parents.length===1?amount(f.parents):null
  f.components=amount(f.children)
  f.equal=f.parent!==null&&f.parent===f.components
 }
 const unresolved=families.filter(f=>f.parent===null).length
 return {families,rows:rows.length,unresolved,total:unresolved?null:amount(families.flatMap(f=>f.parents)),childSubtotal:amount(families.flatMap(f=>f.children)),
  warning:'Parent amounts only within supplied records. Missing awards cannot be detected. Project costs cannot be assigned to a paper from these links.'}
}
