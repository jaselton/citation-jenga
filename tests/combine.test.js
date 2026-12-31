import {test} from 'node:test'
import assert from 'node:assert/strict'
import {combine} from '../src/combine.js'
import counts from '../cases/counts.json' with {type:'json'}
const calc=s=>combine(s.split(' '))
test('Printed totals need measure-specific counts',()=>{
 const a=calc('30 30 1.5 3.2 2.2 0.9 1.4 1.4 28')
 assert.equal(a.full.fits,false)
 assert.deepEqual(a.full.mean,[2.3,2.4])
 assert.equal(a.splits,25)
 assert.deepEqual(a.fits,[15,16,17,18])
 assert.deepEqual(calc('30 30 37.7 30.2 34.0 16.6 19.4 18.2 53').fits,[27])
})
test('Four fruit summaries reconcile by site and by color',()=>{
 for(const ids of [[2,3,6],[4,5,7],[2,4,0],[3,5,1]]){
  const rows=ids.map(i=>counts[i])
  assert.ok(combine([rows[0][1],rows[1][1],...rows.map(x=>x[2]),...rows.map(x=>x[3]),'']).full.fits)
 }
})
test('Variation between groups, ties, zeros, and conditional means',()=>{
 assert.equal(calc('2 2 0.00 10.00 5.00 0.00 0.00 0.00').full.fits,false)
 assert.equal(calc('2 2 0.00 10.00 5.00 0.00 0.00 5.77').full.fits,true)
 assert.equal(calc('2 2 -1 1 1').full.fits,true)
 assert.equal(calc('2 2 -1 1 1.0').full.fits,false)
 assert.ok(calc('3 5 0 0 0 0 0 0').full.fits)
 assert.equal(calc('2 2 0 10 5.5 0.00 0.00 6.2').full.fits,false)
 for(const text of ['0 3 5 8 6','2 2 5 8 6 -1 1 1','2 2 5 8 6 1','2 2 5 8 6 1 1 1 5','2 2 4e6 5 8'])assert.throws(()=>calc(text))
})
test('Random raw samples always pass, even after swapping groups',()=>{
 let seed=74
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
 function stats(xs){
  const mean=xs.reduce((a,b)=>a+b)/xs.length
  return [mean,Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/(xs.length-1))].map(x=>x.toFixed(Math.floor(7*rand())))
 }
 for(let i=0;i<1500;i++){
  const sample=()=>Array.from({length:2+Math.floor(rand()*50)},()=>rand()*200-60)
  const a=sample(),b=sample(),[u,s]=stats(a),[v,t]=stats(b),[z,w]=stats(a.concat(b))
  const f=combine([a.length,b.length,u,v,z,s,t,w]).full
  const g=combine([b.length,a.length,v,u,z,t,s,w]).full
  assert.ok(f.fits&&g.fits)
  assert.deepEqual(f.sd,g.sd)
 }
})
