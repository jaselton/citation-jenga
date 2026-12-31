import {compareEndpoints} from '../src/endpoints.js'
import test from 'node:test'
import assert from 'node:assert/strict'
const printed={osA:'89.4',osB:'87.5',pfsA:'84.3',pfsB:'67.7',claim:'16.6',label:'os'}
const run=changes=>compareEndpoints({...printed,...changes})
test('PERSEUS Table 18, same cutoff and time horizon',()=>{
 assert.deepEqual(run().os,{gap:1.9,lo:1.8,hi:2,fits:false})
 assert.deepEqual(run().pfs,{gap:16.6,lo:16.5,hi:16.7,fits:true})
 assert.equal(run().status,'other')
 assert.equal(run({label:'pfs'}).status,'consistent')
 assert.equal(run({claim:'1.9'}).status,'consistent')
 assert.equal(run({claim:'-1.9'}).status,'neither')
 assert.equal(run({osA:'87.5',osB:'89.4',claim:'-1.9'}).status,'consistent')
})
test('Rounding respects printed precision, boundaries and ambiguous matches',()=>{
 assert.equal(run({osA:'85',osB:'68'}).status,'both')
 assert.equal(run({osA:'85.0',osB:'68.0'}).status,'other')
 assert.deepEqual(run({osA:'0',osB:'100',claim:'-100.0'}).os,{gap:-100,lo:-100,hi:-99,fits:true})
 for(const osA of ['',' ',null,'0xff','0.12345','-1','101',true,90])assert.throws(()=>run({osA}))
 assert.throws(()=>run({label:'time'}))
})
