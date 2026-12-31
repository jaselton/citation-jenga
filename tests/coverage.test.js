import assert from 'node:assert/strict'
import test from 'node:test'
import {coverage,compareCoverage} from '../src/coverage.js'
import data from '../cases/paths.json' with {type:'json'}
test('Count papers once across source paths',()=>{
 assert.deepEqual(coverage(data),{ids:499,open:340,notices:15,links:16,paths:505})
})
test('No assumed denominator, comparisons reverse as expected',()=>{
 assert.throws(()=>compareCoverage(168,47,0,47))
 assert.throws(()=>compareCoverage(168,47,167,47))
 assert.equal(compareCoverage(168,47,1000,1000).order,'Higher share in A')
 assert.equal(compareCoverage(168,47,5000,1000).order,'Higher share in B')
 assert.equal(compareCoverage(168,47,1680,470).order,'Equal shares')
})
