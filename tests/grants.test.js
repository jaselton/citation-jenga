import test from 'node:test'
import assert from 'node:assert/strict'
import {grantsFor,projectOverlap} from '../src/grants.js'
import grants from '../src/grants.json' with {type:'json'}
import data from '../src/data.json' with {type:'json'}
test('distinguish missing coverage from a completed search with no links',()=>{
 assert.equal(grantsFor(grants,'123456'),null)
 assert.deepEqual(grantsFor(grants,'35026158'),[])
})
test('deduplicate shared projects by PMID regardless of number of links',()=>{
 const j=projectOverlap(grants,{id:'26338273'},data.jiang.concat(data.jiang))
 assert.equal(j.reviewed,175)
 assert.equal(j.linked,29)
 assert.equal(j.shared.length,12)
 assert.equal(j.shared.filter(v=>data.jiang[v.i].lost).length,2)
 for(const pair of Object.values(grants.links).flat()){
   assert.equal(grants.projects[pair.application].core_project_num,pair.core)
 }
})
import {awardWindow} from '../src/grants.js'
test('Distinguish award notices from overlapping budgets',()=>{
 const {awardHistory:h}=projectOverlap(grants,{id:'26338273'},[])
 assert.deepEqual(awardWindow(h.projects.flatMap(p=>p.parents),h.published,h.retracted),{before:11,between:7,after:0,unknown:0,overlap:1})
 assert.equal(awardWindow([{notice:h.published},{notice:h.retracted},{notice:'2025-02-29'},{}],h.published,h.retracted).unknown,4)
 assert.equal(projectOverlap(grants,{id:'35026158'},[]).awardHistory,undefined)
})
