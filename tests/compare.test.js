import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compare,doi} from '../src/compare.js'
import {readFileSync} from 'node:fs'
const [a,b]=JSON.parse(readFileSync('cases/version-pair.json'))
test('Blood compatibility preprint and journal reference deposits',()=>{
 const x=compare(a,b,'snapshot')
 assert.equal(x.relationship,'A is a preprint of B')
 assert.equal(compare(b,a).relationship,'B is a preprint of A')
 assert.deepEqual([x.first.entries,x.second.entries,x.shared.length,x.onlyA.length,x.onlyB.length],[17,22,9,2,10])
 assert.deepEqual(x.first.positions['10.3389/fimmu.2018.02722'],[3])
 assert.ok(x.onlyA.includes('10.3389/fimmu.2018.02722'))
 assert.deepEqual(x.second.unmatched.map(x=>x.position),[17,18,21])
})
test('DOI comparison counts repeated references once and checks directional relationships',()=>{
 const v=compare({...a,relation:{},reference:[{DOI:'DOI:10.1111/B'},{DOI:'https://doi.org/10.1111/b'},{DOI:'bad'}]},{...b,relation:{}})
 assert.deepEqual(v.first.positions,{'10.1111/b':[1,2]})
 assert.equal(v.first.unmatched.length,1)
 assert.match(v.relationship,/No preprint/)
 assert.equal(doi('javascript:alert(0)'),'')
 assert.throws(()=>compare(a,a))
 assert.throws(()=>compare(a,{...b,reference:[]}))
 assert.throws(()=>compare(a,{...b,reference:[{}]}))
})
