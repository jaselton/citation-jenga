import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {network} from '../scripts/network.mjs'
const {links,preprints}=JSON.parse(readFileSync('cases/crosslinks.json'))
const {direct,nodes,claims}=network()
test('Jiang cross-citations stay disjoint from the later network',()=>{
 const targets=new Set(links.map(r=>r.target))
 assert.equal(targets.size,120)
 assert.equal(links.length,233)
 assert.equal(new Set(links.map(r=>r.source+'/'+r.target)).size,233)
 for(const row of links){
  assert.ok(claims.includes(row.source)&&row.source!==row.target)
  assert.ok(direct.some(p=>p.id===row.target)&&!nodes[row.target])
  assert.equal(!!row.review,claims.includes(row.target))
  if(row.review)assert.ok(row.manual||row.markers?.length)
  if(row.markers)assert.match(row.pmc,/^PMC\d+$/)
 }
 const reviewed=links.filter(r=>r.review)
 assert.equal(reviewed.length,26)
 assert.equal(new Set(reviewed.map(r=>r.target)).size,13)
 assert.equal(reviewed.filter(r=>r.manual).length,4)
 assert.equal(links.filter(r=>!r.review&&!r.markers).length,71)
 assert.equal(links.filter(r=>!r.review&&r.markers?.some(m=>!m.endsWith('inferred range'))).length,133)
 assert.equal(links.filter(r=>r.markers?.every(m=>m.endsWith('inferred range'))).length,3)
})
test('Preprints retain their version and source identifiers',()=>{
 assert.equal(new Set(preprints.map(r=>r.id)).size,20)
 assert.equal(preprints.filter(r=>r.journal).length,7)
 assert.equal(preprints.filter(r=>r.same).length,6)
 for(const row of preprints){
  assert.ok(claims.includes(row.source))
  if(row.journal)assert.equal(!!nodes[row.journal]?.via.includes(row.source),row.same)
 }
})
