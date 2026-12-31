import {test} from 'node:test'
import assert from 'node:assert/strict'
import {comparePixels,manualMatrix} from '../src/pixels.js'
const tile=(fn,w=60,h=60)=>({w,h,pixels:Float32Array.from({length:w*h},(_,i)=>fn(i%w,Math.floor(i/w)))})
const field=(x,y)=>((x*38+y*71+x*y*13)%211)+5
const a=tile(field)
test('aligned copy, flipped panel and rotation',()=>{
 for(const [b,config] of [[a,{}],[tile((x,y)=>field(59-x,y)),{flip:true}],[tile((x,y)=>field(y,59-x)),{degrees:90}]]){
  const {statistics:s}=comparePixels(a,b,manualMatrix(a,b,config))
  assert.ok(s.r>.99999 && s.fraction>.65 && s.meanAbsoluteDifference<.0001)
 }
})
test('high correlation can hide brightness differences',()=>{
 const b=tile((x,y)=>field(x,y)+20)
 const s=comparePixels(a,b,manualMatrix(a,b)).statistics
 assert.ok(s.r>.99999)
 assert.equal(s.meanAbsoluteDifference,20)
})
test('suppress flat and tiny overlaps, limit unrelated matches',()=>{
 const unrelated=tile((x,y)=>(x*y+x*7+y*8)%213)
 for(const [b,params] of [[tile(()=>245),{}],[a,{dx:55}],[a,{dy:250}]]){
   const s=comparePixels(a,b,manualMatrix(a,b,params)).statistics
   assert.equal(s.r,null);assert.ok(s.warning)
 }
 assert.ok(Math.abs(comparePixels(a,unrelated,manualMatrix(a,unrelated)).statistics.r)<.15)
})
