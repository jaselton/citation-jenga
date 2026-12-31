import test from 'node:test'
import assert from 'node:assert/strict'
import rows from '../cases/notice-readings.json' with {type:'json'}
import supplement from '../cases/supplement.json' with {type:'json'}
import {groups} from '../src/grouped.js'
test('Each individual reading has a unique original and full text locator',()=>{
 assert.equal(Object.keys(rows).length,51)
 for(const [id,r] of Object.entries(rows)){
   assert.equal(supplement.filter(x=>x[5]===id).length,1)
   assert.ok(!groups.some(x=>x.notice===id))
   assert.match(r.pmc,/^PMC\d+$/)
   assert.match(r.sha256,/^[a-f0-9]{64}$/)
 }
})
