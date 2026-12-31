import concerns from '../cases/concerns.json' with {type:'json'}
// Only compare an explicit article number against records in the same paper/notice group.
const records=new Map(),doiIndex=new Map(),families=new Map()
for(const [,kind,,p,d,n,nd] of concerns.rows){
 for(const [i,doi,label]of [[p,d,'Paper'],[n,nd,kind]]){
  if(!records.has(i))records.set(i,{id:i,doi,label,origins:new Set()})
  records.get(i).origins.add(p)
  if(doi){
   if(!doiIndex.has(doi))doiIndex.set(doi,new Set())
   doiIndex.get(doi).add(i)
  }
  if(!families.has(p))families.set(p,new Set())
  families.get(p).add(i)
 }
}
export function resolveLocation({id,doi,articleNumber}){
 const pm=records.get(id)
 const codes=doiIndex.get(doi)
 const code=codes?.size===1?records.get([...codes][0]):null
 if(!pm&&!code)return null
 if((id&&!pm)||(doi&&!code))return null
 const origin=pm&&code?[...pm.origins].filter(i=>code.origins.has(i)):[...(pm||code).origins]
 if(origin.length!==1)return null
 const location=i=>concerns.locations[i]
 const details=r=>({id:r.id,doi:r.doi,label:r.label,number:location(r.id)?.[1]})
 const anchor=location((pm||code).id)
 if(!anchor)return null
 if(pm&&code&&location(pm.id)?.[0]!==location(code.id)?.[0])return null
 const candidates=[...families.get(origin[0])].filter(i=>location(i)?.[0]===anchor[0]&&location(i)[1]===articleNumber)
 const article=candidates.length===1?records.get(candidates[0]):null
 const distinct=new Set([pm,code,article].filter(Boolean).map(r=>r.id)).size
 if(distinct<2)return null
 return {distinct,journal:anchor[2],pmid:pm&&details(pm),doi:code&&details(code),article:article&&details(article)}
}
