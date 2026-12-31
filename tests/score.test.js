import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseTable} from '../src/table.js'
import {customProfiles,summarize,overlap} from '../src/score.js'
const rows=JSON.parse(readFileSync('cases/score.json'))
test('SCORE equal paper weighting and individual counts',()=>{
 const s=summarize(rows)
 assert.deepEqual([s.sample,s.shared,s.tested,s.claims,s.ok,s.all,s.any,s.mixed],[600,144,143,551,344,59,89,30])
 assert.equal((100*s.credit/s.tested).toFixed(1),'53.6')
 assert.deepEqual(overlap(rows),[132,50,11,407])
 const a=summarize(rows,'',true)
 assert.equal((100*a.credit/a.tested).toFixed(1),'73.5')
 assert.deepEqual([a.ok,a.all,a.any,a.mixed],[446,94,110,16])
})
test('Field counts and shared data',()=>{
 const e=summarize(rows,'education')
 assert.deepEqual([e.sample,e.shared],[69,2])
 assert.equal(new Set(rows.map(r=>r[0])).size,6)
})
test('Separate unassessed papers and partial credit',()=>{
 const head='paper,listed,precise,approximate,miss\n'
 const p=customProfiles(parseTable(head+'A,yes,3,0,1\nB,no,0,1,0\nC,yes,0,0,0'))
 assert.deepEqual(overlap(p),[1,1,1,0])
 assert.equal(summarize(p).credit,.75)
 assert.equal(summarize(p,'',true).credit,1.75)
 for(const bad of ['A,no,1,2,3\nA,yes,3,2,1','A,true,0,0,1','A,no,1.5,0,0','B,no,-1,0,0',',no,0,0,0'])assert.throws(()=>customProfiles(parseTable(head+bad)))
})
