// Compressed anonymous profiles. Each tuple stores field, access code,
// precise count, approximate-only, not reproduced, not attemptable, frequency.
export function summarize(profiles,field='',approx=false){
 const papers=[]
 let sample=0,shared=0
 for(const [f,access,p,a,n,x,count] of profiles){
  if(field&&field!==f)continue
  sample+=count
  if(['available_online','shared_on_request'].includes(access))shared+=count
  const total=p+a+n+x,ok=p+(approx?a:0)
  if(total)for(let i=0;i<count;i++)papers.push({total,ok,part:ok/total})
 }
 const sum=fn=>papers.reduce((v,r)=>v+fn(r),0)
 const all=sum(r=>Number(r.part===1)),any=sum(r=>Number(r.part>0))
 return {sample,shared,papers:papers.sort((a,b)=>b.part-a.part||b.total-a.total),
         tested:papers.length,claims:sum(r=>r.total),ok:sum(r=>r.ok),
         credit:sum(r=>r.part),all,any,mixed:any-all}
}
export function overlap(profiles,field=''){
 const result=[0,0,0,0]
 for(const [f,access,p,a,n,x,count] of profiles)if(!field||f===field)
  result[(access==='no'?2:0)+(p+a+n+x?0:1)]+=count
 return result
}
export function customProfiles({headers,rows}){
 const columns=['paper','listed','precise','approximate','miss'].map(k=>headers.indexOf(k))
 if(columns.includes(-1))throw Error('Include paper, listed, precise, approximate and miss columns.')
 const keys=new Set()
 return rows.map(row=>{
  const [key,listed,...ns]=columns.map(i=>row[i].trim())
  if(!key||keys.has(key))throw Error('Use one row per paper with a unique ID.')
  keys.add(key)
  if(!['yes','no'].includes(listed)||ns.some(n=>!/^\d{1,7}$/.test(n)))throw Error('Use yes or no for listed and whole counts of up to seven digits.')
  return ['',listed,...ns.map(Number),0,1]
 })
}
