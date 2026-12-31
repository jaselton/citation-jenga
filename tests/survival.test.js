import test from 'node:test'
import assert from 'node:assert/strict'
import study from '../cases/survival.json' with {type:'json'}
import {contrasts,poolLog} from '../src/survival-stats.js'
import {played} from '../src/timing.js'
const {rows}=study
test('Published Figures 1 and 3 and full-cohort sensitivity check',()=>{
 const estimates=contrasts(rows,'joseph')
 const round=v=>[v.hr,v.lo,v.hi].map(x=>Number(x.toFixed(2)))
 assert.deepEqual(estimates.map(r=>round(r.before)),[[.68,.48,.97],[.41,.31,.54],[.60,.48,.75],[.49,.37,.65]])
 assert.deepEqual(estimates.map(r=>round(r.after)),[[.75,.5,1.14],[.42,.31,.58],[.61,.48,.77],[.52,.39,.69]])
 assert.equal(Math.round(estimates[3].before.i2),52)
 assert.equal(rows.flatMap(r=>r.n).reduce((a,b)=>a+b),3327)
})
test('Only VRD OS changes classification and only for two removals',()=>{
 for(const row of rows){
  const result=contrasts(rows,row.key)
  assert.deepEqual(result.filter(r=>r.lost).map(r=>r.name),['joseph','perseus'].includes(row.key)?['VRD OS']:[])
  for(const r of result){
   assert.ok(Math.abs(Object.values(r.after.weights).reduce((a,b)=>a+b)-1)<1e-9)
   assert.ok(!Object.hasOwn(r.after.weights,row.key))
   assert.ok(r.after.lo>0&&r.after.hi<1.25)
  }
 }
 assert.throws(()=>poolLog([rows[1],rows[1]],'os'))
 assert.throws(()=>contrasts(rows,'unknown'))
 const {source,remaining}=played(37,0)
 assert.equal(new Set([source,...remaining]).size,66)
})
import {reweight} from '../src/survival-stats.js'
import info from '../cases/joseph.json' with {type:'json'}
test('Joseph slides are a sensitivity input, preserving the published plot',()=>{
 const saved=JSON.stringify(rows)
 assert.equal(reweight(rows,info.rows,'published'),rows)
 assert.throws(()=>reweight(rows,info.rows,'80'))
 for(const [level,z] of [['95',1.95996398454],['91',1.69539771027]]){
  const set=reweight(rows,info.rows,level)
  for(const key of ['os','pfs']){
   const {lo,hi}=info.rows[key]
   assert.ok(Math.abs(set.find(r=>r.key==='joseph')[key][1]-(Math.log(hi)-Math.log(lo))/(2*z))<1e-10)
  }
  assert.equal(contrasts(set,'perseus')[0].lost,level==='91')
  assert.equal(contrasts(set,'joseph')[0].lost,true)
 }
 for(const [lo,hi,lost] of [[.296,.964,true],[.304,.956,false]]){
  assert.equal(lo.toFixed(2),'0.30')
  assert.equal(hi.toFixed(2),'0.96')
  const set=reweight(rows,{...info.rows,os:{lo,hi}},'95')
  assert.equal(contrasts(set,'perseus')[0].lost,lost)
 }
 assert.equal(JSON.stringify(rows),saved)
})
