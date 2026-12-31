import assert from 'node:assert/strict'
import test from 'node:test'
import {groups,extras,groupedInfo} from '../src/grouped.js'
import supplement from '../cases/supplement.json' with {type:'json'}
import {pasted,compare} from '../src/batch.js'
test('One-to-many notices retain original identifiers without conflating roles',()=>{
 const all=supplement.concat(extras)
 assert.equal(extras.length,41)
 assert.equal(new Set(all.map(x=>x[3])).size,118)
 assert.equal(groups.flatMap(x=>x.papers).length,47)
 const rows=compare(pasted('41059755\n31486498\n28338172\n39601276').rows,all)
 assert.deepEqual(rows.map(r=>r.hits.length),[20,1,1,10])
 assert.deepEqual(rows.map(r=>r.status),['notice','original','original','notice'])
 assert.equal(groupedInfo(rows[1].hits[0]).entry,13)
 assert.equal(rows[2].hits[0].originalDoi,'')
})
