import test from 'node:test'
import assert from 'node:assert/strict'
import jstat from 'jstat'
import source from '../cases/orchid.json' with {type:'json'}
import output from '../cases/orchid-outcomes.json' with {type:'json'}
function choose(n,k){
 let z=1n
 for(let j=1;j<=k;j++)z=z*BigInt(n-j+1)/BigInt(j)
 return z
}
// Expand tied blocks by binomial multiplicity. Hold only the lower tail.
function lower(blocks,n,observed){
 const target=Math.round(2*Math.min(observed,n*n-observed))+n*(n+1)
 const rows=Array.from({length:n+1},()=>new BigUint64Array(target+1))
 rows[0][0]=1n
 let seen=0
 for(const t of blocks){
  const rank=2*seen+t+1
  const ways=Array.from({length:t+1},(_,k)=>choose(t,k))
  for(let a=Math.min(seen,n-1);a>=0;a--){
   for(let k=1;k<=Math.min(n-a,t);k++){
    const shift=k*rank
    for(let j=a*(a+1);j<=Math.min(target-shift,a*(2*seen-a+1));j++){
     if(rows[a][j])rows[a+k][j+shift]+=rows[a][j]*ways[k]
    }
   }
  }
  seen+=t
 }
 const tail=rows[n].reduce((a,b)=>a+b,0n)
 return Math.min(1,2*Number(tail)/Number(choose(n*2,n)))
}
const equal=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,[a,b].join(' / '))
test('210 tied rank tests, including independent exact checks of all 105 columns',()=>{
 for(const key of ['full','reduced']){
  const indices=source.observed.map((_,i)=>i).filter(i=>key==='full'||!source.pairs.some(p=>p.row===i+2))
  for(const [j,r]of output.tests.entries()){
   const groups=['White','pink'].map(c=>indices.filter(i=>source.plants[i][1]===c).map(i=>source.observed[i][j]))
   const [a,b]=groups,n=a.length,N=2*n
   const U=a.reduce((s,v)=>s+b.reduce((u,w)=>u+(v>w?1:v===w?.5:0),0),0)
   equal(U,r[key].u)
   const vals=groups.flat().sort((a,b)=>a-b)
   const sizes=Array.from(new Set(vals),x=>vals.filter(y=>x===y).length)
   const variance=n*n/12*(N+1-sizes.reduce((s,t)=>s+t**3-t,0)/(N*(N-1)))
   const z=Math.max(0,Math.abs(U-n*n/2)-.5)/Math.sqrt(variance)
   equal(r[key].p,2*jstat.normal.cdf(-z,0,1))
   equal(r[key].exact,lower(sizes,n,U))
  }
  for(const [p,q]of [['p','q'],['exact','exactQ']]){
   const sorted=output.tests.map(t=>t[key]).sort((a,b)=>a[p]-b[p])
   for(const [i,t]of sorted.entries())equal(t[q],Math.min(1,...sorted.slice(i).map((v,j)=>v[p]*105/(i+j+1))))
  }
 }
})
test('Published Table 2 adjusted values and separate garden and fruit tests',()=>{
 const focus=output.tests.filter(r=>r.full.q<.05)
 assert.deepEqual(focus.map(r=>[r.column,r.full.q.toFixed(3)]),[['I','0.011'],['R','0.011'],['BI','0.007'],['DA','0.005'],['DB','0.008']])
 assert.equal(output.tests.filter(t=>t.reduced.q<.05).length,0)
 assert.equal(output.tests.filter(t=>t.reduced.exactQ<.05).length,3)
 assert.equal(output.garden.stat,1333)
 assert.equal(output.garden.p.toFixed(3),'0.128')
 assert.deepEqual(output.fruit.map(r=>r.p.toPrecision(3)),['4.62e-9','0.00000633','0.0000100','0.0000438','0.208'])
})
test('All subset selectors map to the right adjusted compound results',()=>{
 assert.equal(output.subsets.length,source.subsets.length)
 const focus=output.tests.flatMap((t,i)=>t.full.q<.05?[i]:[])
 for(const [i,r]of output.subsets.entries()){
  assert.deepEqual(r.kept,source.subsets[i].kept)
  r.focus.forEach((x,k)=>assert.equal(x<.05,r.below.includes(focus[k])))
 }
})
import control from '../cases/orchid-reference.json' with {type:'json'}
test('Balanced random omission counts and independent recomputation of three draws',()=>{
 for(const key of ['any','retained','matching'])assert.equal(control[key].reduce((a,b)=>a+b),10000)
 assert.equal(control.retained[0],4304)
 equal(control.r2,source.reduced[0].r2)
 for(const v of control.check){
  const rows=v.rows.map(i=>source.observed[i-2])
  assert.equal(new Set(v.rows).size,38)
  const bins=[0,0,0,0]
  for(const i of v.rows)bins[+(i>=29)+2*(source.plants[i-2][1]==='pink')]++
  assert.deepEqual(bins,[8,11,9,10])
  const sums=g=>g.reduce((s,a)=>s+g.reduce((t,b)=>t+(a.reduce((d,x,j)=>d+Math.abs(x-b[j]),0)/200)**2,0),0)/(2*g.length)
  equal(1-(sums(rows.slice(0,19))+sums(rows.slice(19)))/sums(rows),v.r2)
  const probabilities=output.tests.map((_,j)=>{
   const a=rows.slice(0,19).map(r=>r[j]),b=rows.slice(19).map(r=>r[j])
   const U=a.reduce((s,x)=>s+b.reduce((t,y)=>t+(x>y?1:x===y?.5:0),0),0)
   const vals=a.concat(b)
   const sizes=Array.from(new Set(vals),x=>vals.filter(y=>x===y).length)
   const variance=361/12*(39-sizes.reduce((s,t)=>s+t**3-t,0)/(38*37))
   const z=Math.max(0,Math.abs(U-180.5)-.5)/Math.sqrt(variance)
   return {j,p:2*jstat.normal.cdf(-z,0,1)}
  }).sort((a,b)=>a.p-b.p)
  const n=probabilities.findLastIndex((x,i)=>x.p*105<.05*(i+1))+1
  assert.equal(n,v.below)
  assert.equal(probabilities.slice(0,n).filter(x=>output.tests[x.j].full.q<.05).length,v.focal)
 }
})
