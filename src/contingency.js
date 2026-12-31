import j from 'jstat'
export function countsFromText(text){
 const rows=text.trim().split(/\r?\n/).filter(s=>s.trim()).map(line=>{
  const cells=line.trim().split(/[,\t ]+/)
  if(cells.length!==2||!cells.every(v=>/^\d{1,7}$/.test(v)))throw Error('Enter two whole counts per row, separated by spaces or commas.')
  return cells.map(Number)
 })
 return rows
}
// Compare exact integer weights for all feasible two-column tables, conditional
// on both margins. The common denominator is choose(total, first column).
function choose(n,k){
 let weight=1n
 for(let i=1;i<=Math.min(k,n-k);i++)weight=weight*BigInt(n+1-i)/BigInt(i)
 return weight
}
function exact(rows,sums,total,target){
 if(total>300||rows.length>8)return null
 const weights=sums.map(n=>Array.from({length:n+1},(_,k)=>choose(n,k)))
 const observed=rows.reduce((w,[a],i)=>w*weights[i][a],1n)
 const remaining=sums.map((_,i)=>sums.slice(i+1).reduce((a,b)=>a+b,0))
 let count=0,extreme=0n
 function visit(i,left,w){
  for(let k=Math.max(0,left-remaining[i]);k<=Math.min(left,sums[i]);k++){
   const weight=w*weights[i][k]
   if(i===rows.length-1){
    count++
    if(weight<=observed)extreme+=weight
   }else visit(i+1,left-k,weight)
   if(count>300000)return
  }
 }
 visit(0,target,1n)
 return count>300000?null:{p:Number(extreme)/Number(choose(total,target)),count}
}
export function contingency(rows){
 if(!Array.isArray(rows)||rows.length<2||rows.length>100||rows.some(r=>!Array.isArray(r)||r.length!==2||!r.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=9999999)))throw Error('Use 2–100 rows of two nonnegative integer counts each.')
 const sums=rows.map(([a,b])=>a+b),columns=[0,1].map(i=>rows.reduce((v,row)=>v+row[i],0))
 if([...sums,...columns].includes(0))throw Error('Remove empty rows. Both groups must have observations.')
 const total=columns[0]+columns[1]
 const expected=sums.map(n=>columns.map(c=>n*c/total))
 let chi=0
 rows.forEach((r,i)=>r.forEach((x,k)=>{chi+=(x-expected[i][k])**2/expected[i][k]}))
 const df=rows.length-1
 const p=Math.min(1,Math.max(0,1-j.chisquare.cdf(chi,df)))
 return {columns,total,expected,chi,df,p,small:expected.flat().filter(x=>x<5).length,exact:exact(rows,sums,total,columns[0])}
}
export function cox(row){
 const b=+row.beta,se=+row.se
 if(!(se>0&&se<50)||!Number.isFinite(b)||Math.abs(b)>50)throw Error('Check the coefficient and positive standard error.')
 return {ratio:Math.exp(b),interval:[Math.exp(b-1.959964*se),Math.exp(b+1.959964*se)],p:j.erfc(Math.abs(b/se)/Math.SQRT2)}
}
