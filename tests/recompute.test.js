import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recompute} from '../src/recompute.js'
import cases from '../cases/printed.json' with {type:'json'}
test('Five original source examples, with printed rounding',()=>{
 const results=cases.map(recompute)
 assert.deepEqual(results.map(r=>r.verdict),['Values disagree','Values can agree','Values disagree','Values disagree','Values can agree'])
 assert.ok(Math.abs(results[4].center-6.640300506739681e-5)<1e-10)
 assert.ok(Math.abs(results[1].center-7.97063e-14)<1e-18)
 assert.ok(Math.abs(results[2].center-.01037366)<1e-7)
})
test('Trailing zeros narrow the interval and one-sided tests preserve sign',()=>{
 const input={kind:'z',value:'2',reported:'.05'}
 assert.equal(recompute(input).verdict,'Values can agree')
 assert.equal(recompute({...input,value:'2.000',reported:'.050'}).verdict,'Values disagree')
 assert.equal(recompute({...input,tail:'lower',value:'-2'}).center,recompute({...input,tail:'upper'}).center)
 assert.equal(recompute({...input,value:'0'}).hi,1)
})
test('Invalid degrees of freedom, test support and p syntax fail closed',()=>{
 for(const edit of [{value:'-1'},{d1:'0'},{reported:'1.01'},{reported:'1e-3'},{op:'?'}])assert.throws(()=>recompute({...cases[0],...edit}))
})
