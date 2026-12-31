import j from 'jstat'
export function pearsonP(r,n){
 if(!Number.isInteger(n)||n<3||n>10000||!Number.isFinite(r)||Math.abs(r)>1)throw Error('Use 3–10,000 independent pairs and a correlation from −1 to 1.')
 if(!r)return 1
 if(Math.abs(r)===1)return 0
 const p=j.ibeta(1-r*r,(n-2)/2,.5)
 if(!Number.isFinite(p)||p<0||p>1)throw Error('Check the tail probability with independent software.')
 return p
}
const decimal=v=>{
 const s=String(v).trim().replace(/^−/,'-')
 if(!/^[+-]?(?:[01]?\.\d{1,8})$/.test(s)||Math.abs(Number(s))>1)throw Error('Use printed decimal values, preserving zeros after the decimal point.')
 return {value:Number(s),half:.5*10**(-s.split('.')[1].length)}
}
export function correlation(value,n,op,reported){
 const r=decimal(value),p=decimal(reported)
 if(!['=','<','>'].includes(op)||p.value<0)throw Error('Check the reported probability.')
 if(op!=='='&&[0,1].includes(p.value))throw Error('Choose a probability threshold strictly inside 0–1.')
 const central=pearsonP(r.value,n)
 const lo=Math.max(0,Math.abs(r.value)-r.half),hi=Math.min(1,Math.abs(r.value)+r.half)
 const low=op==='<'?0:Math.max(0,p.value-(op==='='?p.half:0))
 const high=op==='>'?1:Math.min(1,p.value+(op==='='?p.half:0))
 // For fixed |r|, p is nonincreasing in sample size. Search the two endpoints.
 function firstTrue(test){
  let a=3,b=10001
  while(a<b){const m=Math.floor((a+b)/2);if(test(m))b=m;else a=m+1}
  return a
 }
 const first=firstTrue(k=>pearsonP(hi,k)<=high+1e-9)
 const last=firstTrue(k=>pearsonP(lo,k)<low-1e-9)-1
 const min=pearsonP(hi,n),max=pearsonP(lo,n)
 const edge=Math.min(high-min,max-low)
 return {value,n,op,reported,central,min,max,first:first<=last?first:null,last:first<=last?last:null,verdict:Math.abs(edge)<1e-8?'Boundary needs review':edge>0?'Values can agree':'Values disagree'}
}
