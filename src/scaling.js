import j from 'jstat'
const numeric=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i
function number(v){
 const s=String(v??'').trim().replace(/^−/,'-')
 return numeric.test(s)&&Number.isFinite(+s)?+s:null
}
export function scaleMatches(first,second){
 if(first.length!==second.length)throw Error('Use equally sized ranges.')
 const rows=[]
 let zero=0,missing=0,exact=0
 for(let i=0;i<first.length;i++){
  const a=number(first[i]),b=number(second[i])
  if(a===null||b===null){missing++;continue}
  if(a===b)exact++
  if(a===0||b===0){zero++;continue}
  const ratio=b/a
  if(!Number.isFinite(ratio)||ratio===0){missing++;continue}
  rows.push({ratio,index:i+1,a})
 }
 const sorted=rows.slice().sort((a,b)=>a.ratio-b.ratio)
 // Consider every observed factor. A moving window avoids quadratic work.
 let start=0,end=0,max=0,best=[],factor=null,tie=Infinity
 for(const {ratio,index} of sorted){
  const eps=Math.abs(ratio)*1e-12
  while(start<sorted.length&&ratio-sorted[start].ratio>eps)start++
  while(end<sorted.length&&sorted[end].ratio-ratio<=eps)end++
  if(end-start>max||(end-start===max&&index<tie)){tie=index;max=end-start;best=[start,end];factor=ratio}
 }
 const matches=sorted.slice(...best).sort((a,b)=>a.index-b.index)
 const distinct=new Set(matches.map(x=>x.a)).size
 return {total:first.length,usable:rows.length,missing,zero,exact,count:max,distinct,
  factor:max>1?factor:null,positions:matches.map(x=>x.index)}
}
export function parseGroups(text){
 if(text.length>500000)throw Error('Use fewer than 500,000 characters.')
 const rows=text.split(/\r?\n/).filter(r=>r.trim())
 const labels=rows.shift()?.split('\t').map(x=>x.trim())||[]
 if(labels.length<2||labels.length>12||labels.some(s=>!s||s.length>64)||new Set(labels).size!==labels.length)
  throw Error('Use 2 to 12 tab-separated columns with a distinct heading on each.')
 const groups=labels.map(()=>[])
 for(const [k,row] of rows.entries()){
   const cells=row.split('\t')
   if(cells.length>labels.length)throw Error('Extra column in data row '+(k+1))
   cells.forEach((s,i)=>{
    if(!s.trim())return
    const v=number(s)
    if(v===null||Math.abs(v)>1e75)throw Error('Check data row '+(k+1)+', column '+(i+1)+'.')
    groups[i].push(v)
   })
 }
 if(groups.some(g=>g.length<2))throw Error('Include at least two numeric values per group.')
 return {groups,labels}
}
export function contrasts(groups,a,b){
 if(a===b||!groups[a]||!groups[b])throw Error('Choose two different groups.')
 if(groups.some(g=>g.length<2||g.some(x=>!Number.isFinite(x))))throw Error('Check group values.')
 const mean=g=>g.reduce((s,x)=>s+x,0)/g.length
 const stats=groups.map(g=>{
  const avg=mean(g)
  return {n:g.length,avg,ss:g.reduce((s,v)=>s+(v-avg)**2,0)}
 })
 const x=stats[a],y=stats[b],difference=x.avg-y.avg
 function tukey(data){
  const df=data.reduce((s,r)=>s+r.n-1,0)
  const mse=data.reduce((s,r)=>s+r.ss,0)/df
  if(!(mse>0))return null
  const q=Math.abs(difference)/Math.sqrt(mse*.5*(1/x.n+1/y.n))
  if(data.length===2)return 2*j.studentt.cdf(-q/Math.SQRT2,df)
  const p=1-j.tukey.cdf(q,data.length,df)
  return Number.isFinite(p)&&p>=0&&p<=1?p:null
 }
 const vx=x.ss/(x.n-1)/x.n,vy=y.ss/(y.n-1)/y.n
 const df=(vx+vy)**2/(vx**2/(x.n-1)+vy**2/(y.n-1))
 const t=(variance,df)=>variance>0&&Number.isFinite(df)?2*j.studentt.cdf(-Math.abs(difference)/Math.sqrt(variance),df):null
 const pooled=(x.ss+y.ss)/(x.n+y.n-2)*(1/x.n+1/y.n)
 return {sizes:stats.map(s=>s.n),difference,pooled:t(pooled,x.n+y.n-2),welch:t(vx+vy,df),full:tukey(stats)}
}
