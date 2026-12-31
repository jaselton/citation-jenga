export const D=[
['Avenell',2012,151,2649,178,2643],['Manson',2018,154,12927,187,12944],['Neale',2022,242,10661,210,10649],['Scragg',2018,30,2558,30,2550],['Trivedi',2003,63,1345,72,1341],['Virtanen',2022,24,1665,11,830],['Wactawski-Wende',2006,344,18176,382,18106]
].map(([name,year,a,n,c,m],i)=>({name,year,a,n,c,m,i,y:Math.log(a*m/(c*n)),v:1/a+1/c-1/n-1/m}))
export function fit(D,remove=-1){
 const d=D.filter(x=>x.i!==remove),sum=f=>d.reduce((s,x)=>s+f(x),0),df=d.length-1
 const mh=Math.log(sum(x=>x.a*x.m/(x.n+x.m))/sum(x=>x.c*x.n/(x.n+x.m)))
 const q=sum(x=>(x.y-mh)**2/x.v),w=sum(x=>1/x.v),tau=Math.max(0,(q-df)/(w-sum(x=>1/x.v**2)/w))
 const s=sum(x=>1/(x.v+tau)),u=sum(x=>x.y/(x.v+tau))/s,z=Math.abs(u)*Math.sqrt(s),t=1/(1+.2316419*z)
 const p=Math.sqrt(2/Math.PI)*Math.exp(-z*z/2)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return {q,tau,p,h:q?Math.max(0,100*(1-df/q)):0,rr:Math.exp(u),lo:Math.exp(u-1.96/Math.sqrt(s)),hi:Math.exp(u+1.96/Math.sqrt(s)),weights:D.map(x=>d.includes(x)?100/(x.v+tau)/s:0),N:sum(x=>x.n+x.m),a:sum(x=>x.a),c:sum(x=>x.c),k:d.length}
}

export function parseTrials(raw,outcome){
 const seen=new Set()
 const lines=raw.trim().split(/\r?\n/)
 if(!outcome.trim()||lines.length<3||lines.length>100)throw Error('Enter an outcome and 3–100 uniquely labeled studies.')
 return lines.map((s,i)=>{
  const [name,...values]=s.split(/[,\t]/).map(x=>x.trim())
  const [a,n,c,m]=values.map(Number)
  if(!name||values.length!==4||!values.every(x=>/^\d+$/.test(x)&&+x>0&&+x<=1e10)||a>=n||c>=m)
    throw Error('Row '+(i+1)+' needs a label and four positive integers. Events must be below each arm total. Zero-event arms need a different model.')
  const label=name.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
  if(seen.has(label))throw Error('Repeated trial label in row '+(i+1)+'. Check for a duplicated study.')
  seen.add(label)
  return {name,i,a,n,c,m,y:Math.log((a/n)/(c/m)),v:(n-a)/(n*a)+(m-c)/(m*c)}
 })
}
export function intervalState(x){
 return x.hi<1?'below 1':x.lo>1?'above 1':'includes 1'
}
export function influence(rows){
 const baseline=fit(rows)
 const sameCounts=new Map()
 const scenarios=rows.map((r,i)=>{
  const key=[r.a,r.n,r.c,r.m].join(',')
  if(!sameCounts.has(key))sameCounts.set(key,[])
  sameCounts.get(key).push(i+1)
  const {rr,lo,hi,h,k,N,q,tau,p}=fit(rows,r.i)
  return {omitted:r.name,position:i+1,rr,lo,hi,h,k,N,q,tau,p,
   originalWeight:baseline.weights[i],logShift:Math.log(rr/baseline.rr),
   interval:intervalState({lo,hi}),changed:intervalState({lo,hi})!==intervalState(baseline)}
 })
 return {baseline,scenarios,identicalCounts:[...sameCounts.values()].filter(a=>a.length>1)}
}
