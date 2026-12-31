import {test} from 'node:test'
import assert from 'node:assert/strict'
import {flow}from '../src/flow.js'
import saved from '../cases/flow.json'with {type:'json'}
test('Separate enrollment, phase and analysis counts in two registry records',()=>{
 const [g,p]=saved
 assert.equal(g.enrollment,224)
 assert.deepEqual(g.flow.periods[0].counts.map(r=>r.started),[103,104,16])
 assert.deepEqual(g.results[0].counts.map(c=>c.value),['97','99'])
 assert.deepEqual(g.results.find(r=>r.title==='Overall Survival (OS)').counts.map(c=>c.value),['103','104','16'])
 assert.equal(p.results.find(r=>r.title==='Overall Survival (OS)').status,'NOT_POSTED')
 assert.equal(p.results.filter(r=>r.status==='POSTED').length,4)
 for(const row of saved.flatMap(s=>s.flow.periods[0].counts)){
  assert.equal(row.gap,0)
  assert.equal(row.reasonGap,0)
 }
})
test('No guessed zeroes, repeated measures, mixed periods or silently unmatched IDs',()=>{
 const f=(...items)=>flow({groups:[{id:'a'}],periods:[{milestones:items.map(([type,numSubjects,groupId='a'])=>({type,achievements:[{groupId,numSubjects}]}))},{milestones:[]}]}).periods
 const a=['STARTED','5'],b=['COMPLETED','4'],c=['NOT_COMPLETED','0']
 assert.equal(f(a,b,c)[0].counts[0].gap,1)
 assert.equal(f(a,b,c)[1].counts[0].gap,null)
 assert.equal(f(a,b,c,a)[0].counts[0].gap,null)
 assert.equal(f(a,b,['NOT COMPLETED',''])[0].counts[0].gap,null)
 assert.ok(f(a,b,['NOT COMPLETED','4','b'])[0].unknown)
 assert.ok(flow({groups:[{id:'a'},{id:'a'}]}).error)
})
import {response}from '../src/response.js'
test('Response bounds cover every omitted binary assignment',()=>{
 const v=response({hit:42,evaluable:99,assigned:104},{hit:31,evaluable:97,assigned:103})
 assert.equal((100*v.low).toFixed(2),'4.46')
 assert.equal((100*v.high).toFixed(2),'15.10')
 for(let a=0;a<=5;a++)for(let b=0;b<=6;b++){
  const d=(42+a)/104-(31+b)/103
  assert.ok(v.low<=d&&d<=v.high)
 }
 for(const hit of [-1,100,0.5,null])assert.throws(()=>response({...v.a,hit},v.b))
})
