import {test} from 'node:test'
import assert from 'node:assert/strict'
import {resolveLocation} from '../src/locators.js'
test('Disentangle article number, DOI and PMID only within one publication group',()=>{
 const x={id:'42206798',doi:'10.1016/j.jacadv.2025.101686',articleNumber:'102607'}
 const r=resolveLocation(x)
 assert.equal(r.distinct,3)
 assert.equal(r.article.label,'Expression of concern')
 assert.equal(r.pmid.label,'Retraction')
 assert.equal(r.doi.label,'Paper')
 assert.equal(resolveLocation({...x,articleNumber:undefined}).distinct,2)
 assert.equal(resolveLocation({...x,id:'40019790'}),null)
 assert.equal(resolveLocation({...x,id:'',articleNumber:'101686'}),null)
 assert.equal(resolveLocation({articleNumber:'102607'}),null)
})
