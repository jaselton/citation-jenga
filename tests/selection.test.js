import {test} from 'node:test'
import assert from 'node:assert/strict'
import {selection} from '../src/selection.js'
import {parseTable} from '../src/table.js'
const data=parseTable('Group,Value,Other\na,1,x\nb,3,y\na,2,z\nb,4,\na, ,z')
test('Drop blanks only from the intended columns and preserve groups',()=>{
 const s=selection(data,0,1)
 assert.deepEqual(s.missing,[0,1,1])
 assert.equal(s.eligible.n,4)
 assert.equal(s.full.n,3)
 assert.equal(s.full.t,null)
 assert.ok(Math.abs(s.eligible.F-8)<1e-12)
 assert.ok(s.eligible.t<0)
})
test('A nonnumeric value, third group or repeated field cannot silently change the model',()=>{
 for(const [a,b] of [[0,0],[0,2],[2,1],[-1,1]])assert.throws(()=>selection(data,a,b))
})
test('Zero variance and missing groups yield no statistic',()=>{
 const s=selection(parseTable('a,b,c\nx,0,y\nx,0,y\ny,1,\ny,1,'),0,1)
 assert.equal(s.eligible.t,null)
 assert.equal(s.full.groups[1].mean,null)
})
