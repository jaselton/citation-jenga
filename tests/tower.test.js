import test from 'node:test'
import assert from 'node:assert/strict'
import {played,clears,drawn} from '../src/timing.js'
import data from '../src/data.json' with {type:'json'}
import extension from '../src/richardson.json' with {type:'json'}
test('both 17 and 18 claim towers reserve the adjacent pull for last',()=>{
 for(const n of [17,18])for(let seed=1;seed<=400;seed++){
   const {slots,source,remaining}=played(seed,n)
   assert.equal(slots.at(-1),source+1)
   assert.equal(slots.length,n)
   assert.equal(new Set([source,...slots,...remaining]).size,66)
   assert.equal(new Set([source,...slots.slice(0,-1)].map(i=>Math.floor(i/3))).size,n)
   assert.equal(drawn(clears(n-1,n)-.001,n),n-1)
   assert.equal(drawn(clears(n-1,n),n),n)
 }
})
test('citation and support slots align with the expanded paper ledger',()=>{
 const j=data.jiang
 assert.equal(j.length,175)
 assert.equal(j.filter(x=>x.hasContext).length,126)
 assert.equal(j.filter(x=>x.lost).length,18)
 assert.equal(j[17].id,'29268619')
 assert.ok(j.slice(0,18).every(x=>x.hasContext&&x.lost))
 assert.equal(new Set(extension.map(x=>x.pmid)).size,37)
 assert.equal(extension.filter(r=>r.passages).length,25)
 assert.equal(extension.filter(r=>r.originalMapLink==='Yes').length,13)
})
