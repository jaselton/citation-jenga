import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {study,trialID,trialLinks} from '../src/trials.js'
import {awardSummary} from '../src/awards.js'
const awards=JSON.parse(readFileSync('cases/awards.json'))
const trials=JSON.parse(readFileSync('cases/trials.json'))
test('Program renewal reconciles each year without double counting',()=>{
 const g=awardSummary(awards)
 assert.equal(g.rows,40)
 assert.equal(g.families.length,5)
 assert.ok(g.families.every(f=>f.equal&&f.children.length===7))
 assert.equal(g.total,16122899)
 assert.equal(g.childSubtotal,g.total)
})
test('Withhold ambiguous totals and reject partial, malformed or duplicated records',()=>{
 const p=awards.results.find(r=>r.subproject_id===null)
 const c=awards.results.find(r=>r.subproject_id!==null)
 const set=(...results)=>({meta:{total:results.length,offset:0},results})
 assert.equal(awardSummary(set(c)).total,null)
 assert.equal(awardSummary(set(p,{...p,appl_id:1})).total,null)
 assert.equal(awardSummary(set({...p,award_amount:null})).total,null)
 assert.equal(awardSummary(set({...p,award_amount:0})).total,0)
 assert.throws(()=>awardSummary(set(p,p)))
 assert.throws(()=>awardSummary(set({...p,subproject_id:undefined})))
 assert.throws(()=>awardSummary({...awards,results:[p]}))
 assert.throws(()=>awardSummary(set(c,{...c,appl_id:2})))
})
test('Two studies share a derived reference yet have different enrollment and reporting',()=>{
 const [a,b]=trials
 assert.deepEqual([a.enrollment,b.enrollment],[35,12])
 assert.deepEqual([a.hasResults,b.hasResults],[false,true])
 assert.deepEqual(b.results[2].counts.map(v=>v.value),['12','12'])
 assert.equal(b.results[1].counts[0].value,'7')
 assert.deepEqual(trialLinks(trials).filter(r=>r.shared).map(x=>x.pmid),['40368603'])
 assert.ok(!b.references.some(r=>r.pmid==='40104524'))
})
test('Strict registry identity and missing results flag',()=>{
 const id=trialID(' nct04552795 ')
 const trial={protocolSection:{identificationModule:{nctId:id,briefTitle:'Test'},statusModule:{overallStatus:'UNKNOWN'}}}
 assert.throws(()=>trialID('NCT123'))
 assert.throws(()=>study('NCT04500847',trial))
 assert.equal(study(id,trial).hasResults,null)
})
test('Two ID searches locate 63 links with detached tables and footnotes included',()=>{
 const {docs,paths}=JSON.parse(readFileSync('cases/trial-mentions.json'))
 assert.equal(Object.keys(docs).length,42)
 assert.equal(paths.length,63)
 assert.equal(new Set(paths.map(x=>x.key+x.nct)).size,63)
 assert.ok(paths.every(x=>x.locations.length&&docs[x.key]&&!x.issue))
 assert.equal(paths.filter(x=>x.locations.some(v=>v.kind==='Cited registry reference')).length,2)
 assert.equal(paths.filter(x=>x.locations.every(v=>v.kind==='Detached table')).length,7)
 assert.equal(paths.filter(x=>x.locations.some(v=>v.kind==='Indexed abstract')).length,1)
})
