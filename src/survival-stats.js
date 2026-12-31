// Inverse-variance random-effects pooling of log hazard ratios, DerSimonian–Laird.
export function poolLog(rows,endpoint){
 if(!['os','pfs'].includes(endpoint)||rows.length<2||new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('Choose at least two distinct studies.')
 const sum=fn=>rows.reduce((a,r)=>a+fn(r),0)
 const y=r=>r[endpoint][0],variance=r=>r[endpoint][1]**2
 if(!rows.every(r=>Number.isFinite(y(r))&&Number.isFinite(variance(r))&&r[endpoint][1]>0))throw Error('Invalid estimate or standard error.')
 const fixed=r=>1/variance(r),W=sum(fixed)
 const mean=sum(r=>fixed(r)*y(r))/W
 const Q=sum(r=>fixed(r)*(y(r)-mean)**2),df=rows.length-1
 const tau2=Math.max(0,(Q-df)/(W-sum(r=>fixed(r)**2)/W))
 const weight=r=>1/(variance(r)+tau2),total=sum(weight)
 const center=sum(r=>weight(r)*y(r))/total,se=1/Math.sqrt(total)
 const hr=Math.exp(center),lo=Math.exp(center-1.96*se),hi=Math.exp(center+1.96*se)
 return {hr,lo,hi,se,Q,tau2,df,i2:Q>0?100*Math.max(0,1-df/Q):0,includesOne:lo<=1&&hi>=1,
  weights:Object.fromEntries(rows.map(r=>[r.key,weight(r)/total]))}
}
export function contrasts(rows,exclude){
 if(!rows.some(r=>r.key===exclude))throw Error('Unknown study.')
 return [true,false].flatMap(subset=>['os','pfs'].map(endpoint=>{
  const set=rows.filter(r=>!subset||r.key!=='cassiopeia')
  const before=poolLog(set,endpoint)
  const after=poolLog(set.filter(r=>r.key!==exclude),endpoint)
  return {subset,endpoint,applies:set.some(r=>r.key===exclude),before,after,lost:!before.includesOne&&after.includesOne,
    name:(subset?'VRD':'All')+' '+endpoint.toUpperCase()}
 }))
}

// Hold the point estimate fixed and use interval width on the log scale.
// Ratios in conference slides are rounded, so this is approximate.
export function reweight(rows,measure,level){
 if(level==='published')return rows
 const z=level==='91'?1.6953977102721358:level==='95'?1.959963984540054:null
 if(!z)throw Error('Unknown interval scenario.')
 return rows.map(r=>{
  if(r.key!=='joseph')return r
  const copy={...r}
  for(const key of ['os','pfs']){
   const {lo,hi}=measure[key]
   copy[key]=[r[key][0],Math.log(hi/lo)/(2*z)]
  }
  return copy
 })
}
