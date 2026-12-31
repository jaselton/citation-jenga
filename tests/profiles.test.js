import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../cases/orchid.json' with {type:'json'}
import {compareProfiles} from '../src/profiles.js'
const headers=Array.from({length:11},(_,i)=>String(i))
const row=n=>headers.map((_,i)=>String(n*(i+1)))
test('Every predicted orchid pair is retrieved alongside four other comparisons',()=>{
 const r=compareProfiles({headers:data.columns,rows:data.observed.map(x=>x.map(String))})
 assert.equal(r.eligible,58)
 assert.equal(r.pairs.length,24)
 assert.equal(r.laterRecords,20)
 assert.equal(r.recordsInPairs,36)
 assert.equal(r.equal+r.scaled,0)
 for(const m of data.pairs)assert.ok(r.pairs.some(p=>p.a===m.source&&p.b===m.row))
})
test('Keep group boundaries, exact and proportional rows separate',()=>{
 const rows=[row(1),row(2),row(1),row(1)]
 rows[3][0]='0'
 const r=compareProfiles({headers,rows})
 assert.equal(r.pairs.length,3)
 assert.equal(r.equal,1);assert.equal(r.scaled,2)
 const groups=compareProfiles({headers,rows},{group:0})
 assert.equal(groups.pairs.length,1)
 assert.equal(groups.equal,1)
})
test('Skip incomplete, nonnumeric, underflowed and sparse profiles without silently filling zeros',()=>{
 const rows=['','NA','-2','1e-800','0xff','1e500','-1'].map(v=>[v,...row(1).slice(1)])
 rows.push(row(0))
 const r=compareProfiles({headers,rows})
 assert.deepEqual(r.skip,{missing:1,invalid:6,sparse:1,group:0})
 assert.throws(()=>compareProfiles({headers,rows},{limit:NaN}))
 assert.throws(()=>compareProfiles({headers,rows},{omit:[0,1]}))
 assert.throws(()=>compareProfiles({headers,rows:Array(800).fill(row(2))}))
})
