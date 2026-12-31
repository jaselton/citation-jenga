import {test} from 'node:test'
import assert from 'node:assert/strict'
import {comparePair,normalizePair} from '../src/identity.js'
import cases from '../cases/identity.json' with {type:'json'}
test('A notice for a different work stays separate and reciprocal corrections stay linked',()=>{
 for(const {left,right} of cases){
  const pair=normalizePair(left.id,right.doi)
  const value=left.id==='33516270'?'related':'different'
  assert.equal(comparePair(pair,left,right),value)
  assert.equal(comparePair(normalizePair(right.id,left.doi),right,left),value)
  assert.equal(comparePair(pair,left,null),'unresolved')
  assert.equal(comparePair(pair,null,right),'unresolved')
  assert.equal(comparePair(pair,left,{...right,id:left.id}),'unresolved')
  assert.equal(comparePair(normalizePair(left.id,left.doi),left,left),'match')
  assert.equal(comparePair(pair,left,{...right,commentCorrectionList:{}}),'different')
 }
})
test('Accept common pasted links and reject query injection or incomplete pairs',()=>{
 assert.deepEqual(normalizePair('https://pubmed.ncbi.nlm.nih.gov/123/','https://doi.org/10.1234/Foo'),{id:'123',doi:'10.1234/foo'})
 for(const doi of ['10.1234/x"','10.1234/','foo','10.1234/x OR title','10.1234/x\\'])assert.throws(()=>normalizePair('987',doi))
 assert.throws(()=>normalizePair('123 AND 1','10.1234/x'))
})
