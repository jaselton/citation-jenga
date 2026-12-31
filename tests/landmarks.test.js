import test from 'node:test'
import assert from 'node:assert/strict'
import {landmarkFit,imagePoint} from '../src/pixels.js'
test('Two rotated and scaled pairs predict the third without fitting it',()=>{
 for(const flip of [true,false])for(const theta of [-.036,0,1.5,-2.12]){
  const pair=(x,y)=>{
   const c=1.274*Math.cos(theta),s=1.274*Math.sin(theta),v=flip?-x:x
   return [x,y,30+c*v-s*y,19+s*v+c*y]
  }
  const fit=[pair(20,20),pair(30,79)]
  const check=pair(75,58)
  const f=landmarkFit([...fit,check],flip)
  assert.ok(f.checks[0].error<1e-10)
  assert.ok(Math.abs(f.scale-1.274)<1e-10)
  assert.ok(Math.abs(f.degrees-theta*180/Math.PI)<1e-10)
  check[2]+=3;check[3]-=4
  const g=landmarkFit([...fit,check],flip)
  assert.deepEqual(f.matrix,g.matrix)
  assert.ok(Math.abs(g.checks[0].error-5)<1e-10)
 }
})
test('Reject degenerate pairs, ignore letterboxing',()=>{
 for(const p of [[[0,0,1,1],[1,1,6,6]],[[1,1,2,2],[8,9,2,2]],[[NaN,1,2,3],[7,8,9,0]]])assert.throws(()=>landmarkFit(p))
 const rect={width:300,height:100,left:100,top:20}
 assert.deepEqual(imagePoint(250,70,rect,200,200),[99.5,99.5])
 assert.equal(imagePoint(150,70,rect,200,200),null)
 assert.equal(imagePoint(300,70,rect,200,200),null)
})
