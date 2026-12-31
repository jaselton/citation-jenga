import test from 'node:test'
import assert from 'node:assert/strict'
import {compareBooks,saveBatch,readBatch} from '../src/compare-notes.js'
import {states} from '../src/notebook.js'
function book(target,claim='Figure 1',root={id:'789'}){
 return {format:'citation-jenga/notes-1',scope:'study',root,entries:[{target,claim,state:states[0],locator:'Table 1',basis:'Text',alternative:'Other'}]}
}
const id={id:'123'},doi={doi:'10.1234/abc'}
test('No transitive merge through a paper with both DOI and PMID',()=>{
 const a=compareBooks([book(id),book({...id,...doi}),book(doi)])
 assert.deepEqual(a.pairs.map(p=>[p.left,p.right]),[[0,1],[1,2]])
 assert.equal(a.records.length,3)
})
test('Conflicting identifiers, scope and source take precedence over identical notes',()=>{
 const b=book({...id,...doi})
 for(const [other,kind]of [[book({...id,doi:'10.1234/def'}),'conflict'],[book(id,'Figure 1',{id:'700'}),'different'],[{...b,scope:'images'},'different'],[b,'repeat'],[book(doi,'Figure 2'),'overlap']]){
   assert.equal(compareBooks([b,other]).pairs[0].kind,kind)
 }
 assert.equal(compareBooks([book(id),book(doi)]).unpaired.length,2)
})
test('Private log round trip keeps both assessments, drops unrelated fields and rejects stale pair decisions',()=>{
 const a=book(id),b=book(id);a.token='private-field';b.entries[0].state=states[2]
 const batch=compareBooks([a,b])
 assert.equal(batch.pairs[0].kind,'decision')
 batch.pairs[0].reason='A change'
 const text=saveBatch(batch)
 assert.equal(text.includes('private-field'),false)
 assert.deepEqual(readBatch([text]),batch)
 assert.throws(()=>readBatch([text.replace('"right":1','"right":0')]))
 assert.throws(()=>compareBooks([a,{...b,entries:[...b.entries,...b.entries]}]))
})

test('A reordered copy of one notebook is not a second independent reader',()=>{
 const a=book(id);a.entries.push(book(doi).entries[0])
 const b={...a,entries:[...a.entries].reverse()}
 assert.deepEqual(compareBooks([a,b]).copies,[[1,2]])
})
