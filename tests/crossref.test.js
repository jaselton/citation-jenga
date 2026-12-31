import test from 'node:test'
import assert from 'node:assert/strict'
import {digestUpdates} from '../src/crossref.js'
import examples from '../src/updates.json' with {type:'json'}
const get=doi=>digestUpdates(doi,examples.find(x=>x.DOI===doi),'2026-12-31').updates
test('One retraction, two attributed records, inverse relationship on the notice',()=>{
 const [u,...others]=get('10.1038/leu.2015.240')
 assert.equal(others.length,0)
 assert.equal(u.direction,'updated-by')
 assert.equal(u.records.length,2)
 assert.equal(u.type,'retraction')
 assert.equal(get(u.doi)[0].direction,'update-to')
 assert.equal(get(u.doi)[0].doi,'10.1038/leu.2015.240')
})
test('A correction remains separate from a retraction',()=>{
 const [u]=get('10.1080/10428194.2023.2209682')
 assert.equal(u.type,'correction')
 assert.equal(get(u.doi)[0].direction,'update-to')
 assert.equal(get('10.3389/fnume.2026.1784215')[0].records[0].source,'publisher')
})
test('Reject unrelated works and malformed links, retain self updates',()=>{
 const DOI='10.1000/xyz'
 assert.throws(()=>digestUpdates(DOI,examples[0]))
 assert.throws(()=>digestUpdates(DOI,{DOI,'updated-by':[{DOI:'javascript:x',type:'notice'}]}))
 assert.equal(digestUpdates(DOI,{DOI,'updated-by':[{DOI,type:'correction'}]}).updates.length,1)
})
test('A self link cannot serve as a distinct dated notice',()=>{
 const DOI='10.1016/j.biopha.2018.01.020'
 const out=digestUpdates(DOI,{DOI,'updated-by':[{DOI,type:'retraction'},{DOI:'10.1016/j.biopha.2025.118546',type:'erratum'}]})
 assert.equal(out.updates[0].self,true)
 assert.ok(!out.updates[1].self)
})
