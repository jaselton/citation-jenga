import {test} from 'node:test'
import assert from 'node:assert/strict'
import {D,influence,parseTrials,fit} from '../src/stats.js'
test('all seven omissions preserve labels and denominators',()=>{
 const {baseline,scenarios}=influence(D)
 assert.equal(baseline.rr.toFixed(3),'0.928')
 assert.deepEqual(scenarios.filter(s=>s.changed).map(s=>s.omitted),['Neale'])
 assert.equal(scenarios[2].rr.toFixed(3),'0.875')
 for(const [i,x] of scenarios.entries()){
   assert.equal(x.N,baseline.N-D[i].n-D[i].m)
   assert.equal(x.k,6)
   assert.equal(x.omitted,D[i].name)
 }
})
test('relabeling and reversing arms produce equivalent estimates',()=>{
 const other=parseTrials(D.map(x=>[x.name,x.c,x.m,x.a,x.n].join(',')).reverse().join('\n'),'trial')
 const a=fit(D),b=fit(other)
 assert.ok(Math.abs(a.rr*b.rr-1)<1e-12)
 assert.ok(Math.abs(a.lo*b.hi-1)<1e-12)
})
test('identical counts flagged with no automatic exclusion',()=>{
 const data=parseTrials('A,1,9,2,9\nB,1,9,2,9\nC,2,9,2,9','x')
 assert.deepEqual(influence(data).identicalCounts,[[1,2]])
 assert.equal(fit(data).k,3)
})
test('no guess for repeated labels, zero arms, missing outcomes or malformed rows',()=>{
 const valid='A,1,9,2,9\nB,2,9,2,9\n'
 for(const r of ['a,1,9,2,9','C,0,9,2,9','C,9,9,2,9','C,1,9,2','C,0.1,9,2,9','C,1,9,2,9,','C,1,9,2,1'])
   assert.throws(()=>parseTrials(valid+r,'x'))
 assert.throws(()=>parseTrials(valid+'C,2,9,1,9',''))
})
