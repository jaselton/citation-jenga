import test from 'node:test'
import assert from 'node:assert/strict'
import {pearsonP,correlation} from '../src/pearson.js'
test('Rounding can reconcile a Pearson correlation only at certain sample sizes',()=>{
 const r=correlation('0.385',7,'=','.0052')
 assert.equal(r.first,51);assert.equal(r.last,51)
 assert.ok(Math.abs(r.central-.39374648104851)<1e-8)
 assert.equal(correlation('-.385',51,'=','.0052').verdict,'Values can agree')
 assert.equal(correlation('.349',7,'<','.05').first,32)
 assert.equal(correlation('.349',7,'>','.05').last,32)
 assert.equal(pearsonP(0,8),1);assert.equal(pearsonP(-1,8),0)
 assert.throws(()=>correlation('1.2',7,'<','.05'))
 assert.throws(()=>correlation('0.1',3.5,'=','.4'))
})
