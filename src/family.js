function parse(v){
 const t=String(v).trim()
 if(/^(?:NA|ND|N\/A|)$/i.test(t))return null
 const m=/^([<>≤≥]?)\s*((?:0?\.\d{1,12}|1(?:\.0{1,12})?|0))$/.exec(t)
 if(!m)throw Error('Use decimal p-values from 0 to 1, optionally with < or >. Mark unavailable values NA or ND.')
 const n=Number(m[2])
 if(m[1]==='<'&&n===0||m[1]==='>'&&n===1)throw Error('Check the direction of a bound.')
 if(m[1])return '<≤'.includes(m[1])?[0,n]:[n,1]
 const places=m[2].split('.')[1]?.length
 if(!places)throw Error('Use printed decimal precision for zero or one, such as 0.000 or 1.000.')
 const half=.5*10**-places
 return [Math.max(0,n-half),Math.min(1,n+half)]
}
export function adjust(values){
 if(!values.length||values.some(x=>!Number.isFinite(x)||x<0||x>1))throw Error('Invalid family.')
 const sorted=values.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v)
 const n=values.length,out=values.map(v=>({raw:v,bonferroni:Math.min(1,n*v)}))
 let hi=0,lo=1
 for(let j=0;j<n;j++){
   const {i,v}=sorted[j]
   out[i].holm=hi=Math.max(hi,Math.min(1,(n-j)*v))
   const r=sorted[n-1-j]
   out[r.i].bh=lo=Math.min(lo,n*r.v/(n-j))
 }
 return out
}
export function family(entries){
 if(entries.length>5000)throw Error('Use at most 5,000 rows.')
 const tested=[],missing=[]
 for(const e of entries){
  const bounds=parse(e.printed)
  if(!bounds){missing.push(e);continue}
  tested.push({...e,bounds})
 }
 if(!tested.length)throw Error('Provide at least one p-value.')
 // The adjustment methods are monotone in each input. Re-rank at each endpoint.
 const [low,high]=[0,1].map(i=>adjust(tested.map(r=>r.bounds[i])))
 return {missing,results:tested.map((r,i)=>({...r,low:low[i],high:high[i]})).sort((a,b)=>a.low.raw-b.low.raw||a.high.raw-b.high.raw)}
}
