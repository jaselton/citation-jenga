// Inputs are printed percentages, preserving trailing zeros as precision.
// Compare conservative closed ranges. A boundary tie remains a possibility.
function printed(s,signed=false){
 if(typeof s!=='string'||!(/^-?\d{1,3}(?:\.\d{1,4})?$/.test(s.trim())))throw Error('Use percentages with up to four decimal places, such as 89.4.')
 const x=Number(s)
 if(x>100||x<(signed?-100:0))throw Error('Use 0 to 100 for each group and −100 to 100 for the difference.')
 const digits=(s.trim().split('.')[1]||'').length
 const half=0.5*10**(-digits)
 return {x,low:Math.max(signed?-100:0,x-half),high:Math.min(100,x+half)}
}
const tidy=x=>+x.toFixed(5)
export function compareEndpoints({osA,osB,pfsA,pfsB,claim,label}){
 if(!['os','pfs'].includes(label))throw Error('Choose a valid outcome.')
 const c=printed(claim,true)
 const diff=(a,b)=>{
  const {x,low,high}=printed(a),r=printed(b)
  const lo=tidy(low-r.high),hi=tidy(high-r.low)
  return {gap:tidy(x-r.x),lo,hi,fits:hi>=tidy(c.low)&&lo<=tidy(c.high)}
 }
 const os=diff(osA,osB),pfs=diff(pfsA,pfsB)
 const status=os.fits===pfs.fits?(os.fits?'both':'neither'):({os,pfs}[label].fits?'consistent':'other')
 return {os,pfs,status,claimedGap:{lo:tidy(c.low),hi:tidy(c.high)}}
}
