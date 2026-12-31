import test from 'node:test'
import assert from 'node:assert/strict'
import {matchRecord,describe} from '../src/notices.js'
import records from '../src/notices.json' with {type:'json'}
const result=id=>describe(matchRecord({id},records))
test('direction matters for Jiang',()=>{
 assert.deepEqual(result('26338273'),{labels:['Retracted paper'],links:[['39438590','Retraction in']]})
 assert.deepEqual(result('39438590').labels,['Retraction notice'])
})
test('Neale erratum is separate from three comments',()=>{
 assert.deepEqual(result('35026158'),{labels:['Correction linked'],links:[['35325597','Erratum in']]})
 assert.deepEqual(result('35325597').labels,['Correction notice'])
 assert.deepEqual(result('25931810').labels,[])
})
test('do not merge incompatible or ambiguous identities',()=>{
 assert.equal(matchRecord({doi:'10.1038/LEU.2015.240'},records).id,'26338273')
 assert.equal(matchRecord({id:'39438590',doi:'10.1038/leu.2015.240'},records),null)
 assert.equal(matchRecord({id:'26338273'},records.concat(records)),null)
 assert.equal(matchRecord({},records),null)
})
import scopes from '../src/scope.json' with {type:'json'}
test('each scope note matches the exact bidirectional MED pair',()=>{
 for(const note of scopes){
   assert.ok(result(note.paper).links.some(([id])=>id===note.notice))
   assert.ok(result(note.notice).links.some(([id])=>id===note.paper))
   assert.equal(new URL(note.source).protocol,'https:')
 }
})
import {crossCheck} from '../src/notices.js'
test('PubMed supplement preserves role and rejects contradictory IDs',()=>{
 assert.deepEqual(crossCheck({id:'40019790'}).map(r=>r.id).sort(),['40643964','41719072','42149676'])
 assert.equal(crossCheck({doi:'10.1681/ASN.0000001155'})[0].role,'paper')
 assert.deepEqual(crossCheck({id:'40019790',doi:'10.1038/nn.3070'}),[])
 assert.equal(crossCheck({id:'31130693'})[0].basis,'editorial')
})
