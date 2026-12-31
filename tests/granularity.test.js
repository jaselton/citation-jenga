import assert from 'node:assert/strict'
import test from 'node:test'
import {screen} from '../src/granularity.js'
import examples from '../cases/counts.json' with {type:'json'}
test('Printed integer summaries and multi-item caution',()=>{
 for(const [,n,mean,sd]of examples)assert.equal(screen({n,mean,sd}).status,'compatible')
 assert.equal(screen({n:28,mean:'5.22'}).status,'mean')
 assert.equal(screen({n:28,mean:'5.22',items:5}).status,'compatible')
 assert.equal(screen({n:28,mean:'5.2'}).status,'compatible')
 for(const mean of ['0.12','0.13'])assert.equal(screen({n:8,mean}).status,'boundary')
 assert.equal(screen({n:5,mean:'1.20',binary:true}).status,'mean')
 assert.equal(screen({n:2,mean:'0.50',sd:'0.50'}).status,'sd')
 assert.equal(screen({n:2,mean:'0.50',sd:'0.50',population:true}).status,'compatible')
 assert.equal(screen({n:100000,mean:'5',sd:'0'}).status,'limit')
 for(const mean of ['NaN','Infinity','0x1','',null,'-1','1e3'])assert.throws(()=>screen({n:2,mean}))
})
test('No false rejection across small raw count samples',()=>{
 for(let x=0;x<6;x++)for(let y=0;y<6;y++)for(let z=0;z<6;z++){
  for(const k of [1,2,5])for(const pop of [true,false]){
   const m=(x+y+z)/3
   const sd=Math.sqrt(((x-m)**2+(y-m)**2+(z-m)**2)/(pop?3:2))/k
   for(const dp of [0,1,2,4]){
    const result=screen({n:3,mean:(m/k).toFixed(dp),sd:sd.toFixed(dp),population:pop,items:k,binary:k>=Math.max(x,y,z)})
    assert.ok(['boundary','compatible'].includes(result.status))
   }
  }
 }
})
test('Bounded range examples and parity-compatible but unreachable squared totals',()=>{
 const opts={bounded:true,lower:0,upper:10,n:30}
 for(const mean of ['8.96','9.96'])assert.equal(screen({...opts,mean}).status,'mean')
 assert.equal(screen({...opts,mean:'9.93',sd:'0.18'}).status,'sd')
 assert.deepEqual(screen({...opts,mean:'9.93',sd:'0.25'}).interior.witness.frequencies,{9:2,10:28})
 const pair={n:2,mean:'2.00',sd:'2.00'}
 assert.equal(screen(pair).status,'compatible')
 assert.equal(screen({...opts,...pair}).status,'sd')
 assert.throws(()=>screen({...opts,mean:'2.1',upper:'0'}))
})
test('Bounded search agrees with exhaustive enumeration including ties',()=>{
 for(const population of [true,false]){
  const feasible=[]
  for(let a=1;a<=5;a++)for(let b=a;b<=5;b++)for(let c=b;c<=5;c++)for(let d=c;d<=5;d++){
   const m=(a+b+c+d)/4
   feasible.push([m,Math.sqrt([a,b,c,d].reduce((s,v)=>s+(v-m)**2,0)/(population?4:3))])
  }
  for(let i=10;i<=50;i++)for(let j=0;j<=30;j++){
   const mean=(i/10).toFixed(1),sd=(j/10).toFixed(1)
   const result=screen({n:4,lower:1,upper:5,bounded:true,population,mean,sd})
   const gap=Math.min(...feasible.map(([m,s])=>Math.max(Math.abs(m-mean),Math.abs(s-sd))))
   assert.equal(['compatible','boundary'].includes(result.status),gap<=.050000001)
   assert.equal(result.status==='compatible',gap<.049999999)
  }
 }
})
