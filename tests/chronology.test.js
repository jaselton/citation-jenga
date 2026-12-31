import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/data.json' with {type:'json'}
import {chronology} from '../src/chronology.js'
test('Separate publication after retraction from manuscript acceptance and support',()=>{
 const s=chronology(data.jiang)
 assert.deepEqual([s.before,s.sameDay,s.after,s.acceptedBefore,s.submittedAfter,s.losses,s.missing],[169,0,6,3,1,0,2])
 assert.equal(s.years.find(r=>r.year==='2024').after,3)
 assert.equal(s.later.filter(r=>r.xml&&r.bodyRetractionTerm===false).length,4)
 assert.equal(s.later.find(r=>r.id==='39887821').first,'2025-01-30')
 assert.ok(!s.later.some(r=>r.id==='39384021'))
 assert.equal(s.later.reduce((n,r)=>n+Number(data.jiang[r.i].id===r.id),0),6)
})
