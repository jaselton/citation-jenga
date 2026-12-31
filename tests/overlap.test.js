import test from 'node:test'
import assert from 'node:assert/strict'
import {D,fit} from '../src/stats.js'
import {excludeRows} from '../src/overlap.js'
test('Multiple exclusions use only the kept rows and never change the source',()=>{
 const frozen=structuredClone(D)
 const x=excludeRows(D,[5,1,1])
 assert.deepEqual(x.scenario,fit(D.filter((_,i)=>![1,5].includes(i))))
 assert.deepEqual(x.excluded.map(r=>r.row),[2,6])
 assert.deepEqual(D,frozen)
 assert.equal(excludeRows(D,[2]).scenario.rr,fit(D,2).rr)
 assert.throws(()=>excludeRows(D,[0,1,2,3,4,5]))
 assert.throws(()=>excludeRows(D,[-1]))
})
