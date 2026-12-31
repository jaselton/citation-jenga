import test from 'node:test'
import assert from 'node:assert/strict'
import {checkPair,summarizePairs} from '../src/pair-index.js'
import map from '../cases/pair-index.json' with {type:'json'}
import audit from '../cases/pair-audit.json' with {type:'json'}
test('Offline coverage is measured separately from disagreements',()=>{
 assert.equal(Object.keys(map).length,20092)
 const summary=summarizePairs(Object.entries(map).map(([id,doi])=>({pair:checkPair({id,doi:doi||'10.0000/example'})})))
 assert.equal(summary.agree,20079)
 assert.equal(summary['no indexed DOI'],13)
 assert.equal(checkPair({id:'999999999',doi:'10.0000/test'}).state,'outside sample')
 assert.equal(checkPair({id:'18231859'}).state,'one ID')
})
test('Preserve distinctions across 95 occurrences',()=>{
 let count=0
 for(const r of audit){
  const pair=checkPair({id:r.id,doi:r.xmlDoi})
  assert.equal(pair.state,'different')
  assert.equal(pair.review,r.status)
  assert.equal(pair.expected,r.canonical)
  count+=r.n
 }
 assert.equal(count,95)
})
