// Closed rounding intervals, including boundary ties. Exact arithmetic for decisions.
function count(x){
 if(!/^[1-9]\d{0,6}$/.test(x)||+x<2||+x>1000000)throw Error('Enter group sizes from 2 to 1,000,000.')
 return +x
}
function interval(x,sd){
 if(!/^-?\d{1,9}(?:\.\d{1,6})?$/.test(x)||sd&&x.startsWith('-'))throw Error('Use printed decimals with up to six places and nonnegative SDs.')
 const half=10n**BigInt(6-(x.split('.')[1]||'').length)
 const v=BigInt(x.replace('.',''))*2n*half
 return [sd&&v===0n?0n:v-half,v+half]
}
const lo=(x,y)=>x<y?x:y,hi=(x,y)=>x>y?x:y
function check(A,B,[a,b,t],sd){
 const m=BigInt(A),n=BigInt(B),N=m+n
 const start=m*a[0]+n*b[0],end=m*a[1]+n*b[1]
 const mean=[start,end].map(x=>Number(x)/Number(N)/2e6)
 const out={A,B,mean,meanFits:start<=N*t[1]&&end>=N*t[0]}
 if(!out.meanFits||!sd)return {...out,fits:out.meanFits}
 // The greatest feasible a-b is the tightest of the box and two weighted-mean constraints.
 // Express both endpoints over common denominator m*n.
 const D=m*n
 const maxDiff=(x,y,u,v)=>lo(D*(x[1]-y[0]),lo(u*N*(x[1]-t[0]),v*N*(t[1]-y[0])))
 const upper=maxDiff(a,b,m,n),lower=-maxDiff(b,a,n,m)
 const near=hi(0n,hi(lower,-upper)),far=hi(upper,-lower)
 const [sa,sb,st]=sd
 const denom=N*(N-1n)*D
 const variance=(j,d)=>N*D*((m-1n)*sa[j]**2n+(n-1n)*sb[j]**2n)+d*d
 const min=variance(0,near),max=variance(1,far)
 return {...out,sd:[min,max].map(x=>Math.sqrt(Number(x)/Number(denom))/2e6),
  fits:min<=denom*st[1]**2n&&max>=denom*st[0]**2n}
}
export function combine(values){
 const [A,B,a,b,t,sa,sb,st,obs]=values.map(x=>String(x).trim())
 const m=count(A),n=count(B)
 const means=[a,b,t].map(x=>interval(x,false))
 const sd=[sa,sb,st].some(Boolean)?[sa,sb,st].map(x=>interval(x,true)):null
 const full=check(m,n,means,sd)
 if(!obs)return {full}
 if(!/^[1-9]\d{0,6}$/.test(obs)||+obs<4||+obs>m+n)throw Error('The observed total must be between 4 and the two groups combined.')
 const start=Math.max(2,+obs-n),end=Math.min(m,+obs-2)
 if(end-start>=50000)throw Error('Limit the search to 50,000 possible splits.')
 const fits=[]
 let meanFits=0
 for(let i=start;i<=end;i++){
  const result=check(i,+obs-i,means,sd)
  if(result.meanFits)meanFits++
  if(result.fits)fits.push(i)
 }
 return {full,observed:+obs,splits:end-start+1,meanFits,fits}
}
