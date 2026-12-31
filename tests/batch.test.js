import test from 'node:test'
import assert from 'node:assert/strict'
import {pasted,compare} from '../src/batch.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import counts from '../cases/notice-counts.json' with {type:'json'}
const index=JSON.parse(gunzipSync(readFileSync(new URL('../cases/notice-index.gz',import.meta.url))))
test('Same source for counts and pair index, no author names or reasons in compact records',()=>{
 assert.equal(index.sha256,counts.sha256)
 assert.equal(index.rows.length,counts.records)
 assert(index.rows.every(r=>r.length===7))
 assert.equal(index.rows.filter(r=>!r[3]&&!r[4]).length,5198)
})
test('A disagreement overrides a single matching ID, and each line keeps its own role',()=>{
 const data=pasted('PMID: 26338273\nhttps://doi.org/10.1038/LEU.2015.240\n39438590 10.1038/leu.2015.240\n26338273\n39438590\nnot an id')
 assert.deepEqual(data.skipped,['Line 6'])
 const list=compare(data.rows,index.rows)
 assert.deepEqual(list.map(x=>x.status),['original','original','conflict','original','notice'])
 assert.equal(list[2].hits.length,2)
 assert.equal(list[0].hits[0].noticeId,'39438590')
})
test('One paper can have several updates or identical original and notice identifiers',()=>{
 const r=compare(pasted('29282102\n29422112\n10.9999/fictional-test').rows,index.rows)
 assert.equal(r[0].hits.length,2)
 assert.equal(r[1].status,'mixed')
 assert.equal(r[2].status,'unmatched')
})
import sample from '../cases/review70.json' with {type:'json'}
test('Separate the two paths in a real 70-entry review',()=>{
 const matches=compare(sample,index.rows).filter(r=>r.hits.length)
 assert.equal(sample.length,70)
 assert.deepEqual(matches.map(r=>[r.label,r.status]),[['Reference 50','original'],['Reference 63','conflict']])
})
import extra from '../cases/supplement.json' with {type:'json'}
test('Explicit supplement adds 77 new originals without relabeling the primary file',()=>{
 const input=extra.map(r=>({label:r[0],id:r[3],doi:r[4]}))
 assert.equal(new Set(input.map(r=>r.id)).size,77)
 assert.equal(extra.filter(r=>r[5]).length,76)
 assert(compare(input,index.rows).every(r=>r.status==='unmatched'))
 const add=compare(input,index.rows.concat(extra))
 assert(add.every(r=>r.status==='original'&&r.hits.length===1&&r.hits[0].evidence==='both'))
 assert.equal(add.find(x=>x.id==='32686982').hits[0].date,'2024-11-27')
})

import {titleKey,repeatedKeys} from '../src/batch.js'
test('Case, punctuation, Greek beta and accents do not separate titles',()=>{
 assert.equal(titleKey('Wnt/β-Caténin signaling'),titleKey('Wnt beta catenin signaling'))
 assert.equal(titleKey('⁹⁰Y radioembolization'),titleKey('90Y radioembolization'))
})
test('A shared title can hide two destinations and one DOI can accompany two titles',()=>{
 const r=repeatedKeys([{title:'One very long biomedical title',doi:'a'},{title:'One very long biomedical title.',doi:'b'},{title:'Another biomedical title',doi:'a'}])
 assert.deepEqual(r.map(x=>x.status),['Title variation','Different identifiers'])
 assert.deepEqual(r[1].positions,[0,1])
})
test('Check both DOIs and PMIDs while preserving row identity',()=>{
 const rows=pasted('12345 10.1000/a\n12345 10.1000/b\n67890 10.1000/B').rows
 const groups=repeatedKeys(rows)
 assert.equal(groups.length,2)
 assert.ok(groups.every(g=>g.status==='Different identifiers'))
 assert.equal(rows.length,3)
})
