import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkOffsets} from '../src/offsets.js'
const references=['Green river','First creek','Orange valley','Grand bluff','Fourth place'].map((title,i)=>({id:'r'+i,title,printed:'['+(i+1)+']'}))
const make=(n,label)=>({ids:['r'+(n-1)],labels:[String(n)],values:[label]})
test('Use printed numbers, reject conflicts, and break a run at skipped markers',()=>{
 const rows=[make(2,'Green River'),make(3,'First-Creek'),make(4,'Orange_valley'),make(5,'Grand bluff')]
 const out=checkOffsets({rows},references.slice().reverse(),0)
 assert.equal(out.earlier,4)
 assert.deepEqual(out.runs,[{first:1,last:4,start:2,end:5,offset:-1}])
 rows[1].labels=['7']
 assert.equal(checkOffsets({rows},references,0).runs.length,0)
 rows[2].ids.push('r1')
 assert.equal(checkOffsets({rows},references,0).tested,2)
 assert.equal(checkOffsets({rows},[...references,references[1]],0).tested,1)
})
test('55 published Zeng rows include 13 consecutive earlier titles',()=>{
 const ledger=JSON.parse(readFileSync('cases/offsets.json'))
 assert.deepEqual([ledger.tested,ledger.earlier,ledger.aligned,ledger.ambiguous,ledger.other],[55,32,2,20,1])
 assert.ok(ledger.rows.filter(x=>!x.skip).every(x=>[6,7].includes(x.page)))
 assert.equal(ledger.runs.at(-1).end,96)
 assert.equal(ledger.runs.at(-1).start,84)
 assert.equal(ledger.rows.find(x=>x.printed===90).hits[0].doi,'10.1080/21655979.2021.1960769')
})
