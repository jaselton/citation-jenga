import test from 'node:test'
import assert from 'node:assert/strict'
import d from '../cases/orchid.json' with {type:'json'}
test('Orchid source checks distinguish nonzero measurements and structural zeros',()=>{
 assert.deepEqual(d.controls.map(s=>s.matches),[0,0,20,0])
 assert.equal(d.pairs.reduce((s,r)=>s+r.nonzero,0),1284)
 for(const {source,row,predicted,maxError}of d.pairs){
  assert.ok(source<row)
  assert.equal(predicted.length,105)
  assert.equal(Math.max(...predicted.map((v,i)=>Math.abs(v-d.observed[row-2][i]))),maxError)
  assert.ok(maxError<1e-12)
 }
})
test('Orchid sensitivity checks cover every eligible subset exactly once',()=>{
 const seen=new Set()
 for(const r of d.subsets){
  assert.equal(new Set(r.kept).size,4)
  assert.ok(r.kept.every(n=>d.pairs.some(p=>p.row===n)))
  assert.equal(r.kept.filter(i=>d.plants[i-2][1]==='White').length,1)
  seen.add(r.kept.slice().sort().join(','))
 }
 assert.equal(seen.size,1200)
 assert.equal(d.subsets.filter(r=>r.p>=.05).length,20)
 assert.equal(d.single.length,58)
 for(const r of [...d.single,...d.full,...d.reduced,...d.subsets]){
  assert.equal((r.hits+1)/(r.draws+1),r.p)
  if(r.n!==42)assert.ok(r.p<.05)
 }
})
