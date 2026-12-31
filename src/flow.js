const list=x=>Array.isArray(x)?x:[]
const text=x=>typeof x==='string'?x.trim():''
function count(rows,id){
 const cells=list(rows).filter(a=>a.groupId===id)
 if(cells.length!==1)return null
 const value=cells[0].numSubjects
 return /^\d{1,10}$/.test(String(value))?Number(value):null
}
export function flow(data){
 if(!data)return null
 const groups=list(data.groups),ids=groups.map(g=>text(g.id))
 if(!groups.length||ids.some(id=>!id)||new Set(ids).size!==ids.length)return {error:'Missing or duplicate flow group identifiers.'}
 const periods=list(data.periods).map(period=>{
  const steps=list(period.milestones),reasons=list(period.dropWithdraws)
  const label=s=>text(s.type).toUpperCase().replaceAll('_',' ')
  const counts=ids.map((id,i)=>{
   const cells=steps.map(s=>({name:text(s.type),count:count(s.achievements,id),comment:text(s.comment)}))
   function get(key){
    const indexes=steps.flatMap((v,k)=>label(v)===key?[k]:[])
    return indexes.length===1?cells[indexes[0]].count:null
   }
   const started=get('STARTED'),completed=get('COMPLETED'),unfinished=get('NOT COMPLETED')
   const reasonsByGroup=reasons.map(r=>({name:text(r.type),count:count(r.reasons,id)}))
   const reasonTotal=reasons.length&&reasonsByGroup.every(r=>r.count!==null)?reasonsByGroup.reduce((s,r)=>s+r.count,0):null
   return {id,name:text(groups[i].title)||id,started,completed,unfinished,cells,reasons:reasonsByGroup,reasonTotal,
    gap:[started,completed,unfinished].includes(null)?null:started-completed-unfinished,
    reasonGap:unfinished===null||reasonTotal===null?null:unfinished-reasonTotal}
  })
  const unknown=steps.some(s=>list(s.achievements).some(a=>!ids.includes(a.groupId)))||reasons.some(s=>list(s.reasons).some(a=>!ids.includes(a.groupId)))
  return {title:text(period.title),counts,unknown}
 })
 return {periods,recruitment:text(data.recruitmentDetails),assignment:text(data.preAssignmentDetails)}
}
