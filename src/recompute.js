import j from 'jstat'
function rounded(s){
 const str=String(s).trim().replace(/^−/,'-')
 if(!/^[+-]?(?:\d{1,7}(?:\.\d{1,9})?|\.\d{1,9})$/.test(str))throw Error('Use the printed decimals, including trailing zeros. Up to nine decimal places.')
 const half=.5*10**-(str.split('.')[1]?.length||0)
 return {v:+str,lo:+str-half,hi:+str+half}
}
function df(x){
 if(!/^\d{1,5}(?:\.\d{1,6})?$/.test(String(x))||+x<1||+x>10000)throw Error('Enter degrees of freedom between 1 and 10,000.')
 return +x
}
export function recompute({kind,value,d1,d2,tail='two',reported,op='='}){
 const stat=rounded(value),p=rounded(reported)
 if(p.v<0||p.v>1||!['<','>','='].includes(op))throw Error('Check the reported probability and comparison.')
 if(!['t','z','F','chi'].includes(kind)||!['two','lower','upper'].includes(tail))throw Error('Choose a supported test and tail.')
 const a=kind==='z'?null:df(d1),b=kind==='F'?df(d2):null
 const positive=['F','chi'].includes(kind)
 if(positive&&stat.v<0)throw Error('F and chi-square are nonnegative.')
 if(Math.abs(stat.v)>10000)throw Error('Outside the supported statistic range.')
 function probability(x){
   if(kind==='F')return x<=0?1:j.centralF.cdf(1/x,b,a)
   if(kind==='chi')return 1-j.chisquare.cdf(Math.max(x,0),a)
   const cdf=y=>kind==='t'?j.studentt.cdf(y,a):j.normal.cdf(y,0,1)
   return tail==='two'?2*cdf(-Math.abs(x)):cdf(tail==='upper'?-x:x)
 }
 const center=probability(stat.v),values=[center,probability(stat.lo),probability(stat.hi)]
 if(!positive&&tail==='two'&&stat.lo<=0&&stat.hi>=0)values.push(1)
 if(values.some(v=>!Number.isFinite(v)||v< -1e-7||v>1+1e-7))throw Error('Numerical check failed. Verify with independent software.')
 const lo=Math.max(0,Math.min(...values)),hi=Math.min(1,Math.max(...values))
 const delta=op==='<'?lo-p.v:op==='>'?p.v-hi:Math.max(lo-p.hi,p.lo-hi)
 // A narrow margin around the boundary is deliberately inconclusive.
 const verdict=Math.abs(delta)<1e-6?'Boundary needs review':delta>0?'Values disagree':'Values can agree'
 return {center:Math.min(1,Math.max(0,center)),lo,hi,verdict}
}
