import groups from '../cases/grouped.json' with {type:'json'}
export const extras=groups.flatMap(g=>g.papers.filter(p=>!p.inSample).map(p=>['MED/'+p.id,'Retraction',g.date,p.id,p.doi,g.notice,g.doi]))
export function groupedInfo(hit){
 const g=groups.find(g=>g.notice===hit.noticeId)
 if(!g)return null
 const i=g.papers.findIndex(p=>p.id===hit.originalId)
 if(i<0)return null
 return {notice:g.notice,count:g.papers.length,scope:g.scope,publisher:g.publisher,entry:g.ordered?i+1:null}
}
export {groups}
