import reports from '../cases/angeletti.json' with {type:'json'}
export {reports}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const logistic=x=>1/(1+Math.exp(-x))
export function pool(rows,outcome,correction=.5){
 if(![2,3].includes(outcome)||rows.length<2||![.5,.25,1].includes(correction))throw Error('Select at least two reports and a supported model.')
 const data=rows.map(r=>{
  const n=r[1],x=r[outcome]
  if(!Number.isInteger(n)||!Number.isInteger(x)||x<0||n<x||n<1)throw Error('Invalid counts')
  const c=x===0||x===n?correction:0
  return {n,x,y:Math.log((x+c)/(n-x+c)),v:1/(x+c)+1/(n-x+c)}
 })
 function fit(t){
  const w=data.map(d=>1/(d.v+t)),W=sum(w)
  const mu=sum(data.map((d,i)=>w[i]*d.y))/W
  const score=sum(data.map((d,i)=>w[i]**2*((d.y-mu)**2+1/W)))-W
  return {score,mu,se:1/Math.sqrt(W),weights:w.map(v=>v/W)}
 }
 let tau=0
 if(fit(0).score>0){
  let a=0,b=1
  while(fit(b).score>0)b*=2
  for(let i=0;i<60;i++){
   const t=(a+b)/2
   if(fit(t).score>0)a=t
   else b=t
  }
  tau=(a+b)/2
 }
 const {mu,se,weights}=fit(tau)
 return {n:sum(data.map(d=>d.n)),events:sum(data.map(d=>d.x)),tau2:tau,weights,
  estimate:logistic(mu),lower:logistic(mu-1.959963984540054*se),upper:logistic(mu+1.959963984540054*se)}
}
export const rounded=r=>[r.estimate,r.lower,r.upper].map(x=>Math.round(100*x)).join(' ')
